/* eslint-disable no-loop-func */
import { Path } from 'slate';
import {
  getNode,
  insertNodes,
  removeNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import {
  ELEMENT_IMPORT,
  ELEMENT_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TABLE_VARIABLE_NAME,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  ImportElement,
  MyEditor,
  TableCellElement,
  TableCellType,
  TableElement,
  TableRowElement,
} from '@decipad/editor-types';
import { Computer, Result, SerializedType } from '@decipad/computer';
import { isElementOfType, requirePathBelowBlock } from '@decipad/editor-utils';

interface ImportTableProps {
  editor: MyEditor;
  path: Path;
  table: Result.Result<'table'>;
  computer: Computer;
}

const valueToString = (result: Result.OneResult | undefined): string => {
  if (result == null || typeof result === 'symbol') {
    return '';
  }
  return result.toString();
};

const cellType = (type: SerializedType): TableCellType => {
  switch (type.kind) {
    case 'boolean':
    case 'date':
    case 'number':
    case 'string':
      return type;
    default:
      throw new Error(`Don't know how to convert cell of type ${type.kind}`);
  }
};

const dataRows = (table: Result.Result<'table'>): TableRowElement[] => {
  let it = -1;
  const rows: TableRowElement[] = [];
  let hasMoreData = true;
  while (hasMoreData) {
    it += 1;
    const cells: Array<TableCellElement> = table.value.map((col) => {
      if (col.length < it) {
        hasMoreData = false;
      }
      const text = valueToString(col[it]);
      return {
        type: ELEMENT_TD,
        id: nanoid(),
        children: [
          {
            text,
          },
        ],
      };
    });
    if (hasMoreData) {
      rows.push({
        type: ELEMENT_TR,
        id: nanoid(),
        children: cells,
      });
    }
  }

  return rows;
};

const tableElement = (
  blockId: string,
  computer: Computer,
  table: Result.Result<'table'>
): TableElement => {
  return {
    id: blockId,
    type: ELEMENT_TABLE,
    children: [
      {
        type: ELEMENT_TABLE_CAPTION,
        id: nanoid(),
        children: [
          {
            id: nanoid(),
            type: ELEMENT_TABLE_VARIABLE_NAME,
            children: [
              { text: computer.getAvailableIdentifier('ImportedTable', 1) },
            ],
          },
        ],
      },
      {
        type: ELEMENT_TR,
        id: nanoid(),
        children: table.type.columnNames.map((columnName, columnIndex) => ({
          type: ELEMENT_TH,
          id: nanoid(),
          cellType: cellType(table.type.columnTypes[columnIndex]),
          children: [
            {
              text: columnName,
            },
          ],
        })),
      },
      ...dataRows(table),
    ],
  };
};

export const importTable = ({
  editor,
  path,
  table,
  computer,
}: ImportTableProps): void => {
  const importElement = getNode<ImportElement>(editor, path);
  if (importElement && isElementOfType(importElement, ELEMENT_IMPORT)) {
    const t = tableElement(importElement.id, computer, table);
    if (importElement) {
      withoutNormalizing(editor, () => {
        insertNodes(editor, t, {
          at: requirePathBelowBlock(editor, path),
        });
        removeNodes(editor, { at: path });
      });
    }
  }
};
