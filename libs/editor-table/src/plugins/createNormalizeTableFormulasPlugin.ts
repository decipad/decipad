import { isElement } from '@udecode/plate';
import { Editor, Node, NodeEntry, Transforms } from 'slate';
import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_TABLE,
  ELEMENT_TD,
  ELEMENT_TH,
  TableElement,
} from '@decipad/editor-types';
import { enumerate, indices } from '@decipad/utils';
import { nanoid } from 'nanoid';

const tableIsSquare = ({
  children: [, headerRow, ...dataRows],
}: TableElement) =>
  headerRow?.children?.length > 0 &&
  dataRows.every((tr) => tr.children?.length === headerRow.children?.length);

const getBlankCell = (isFirst: boolean) => {
  const id = nanoid();
  const children = [{ text: '' }];

  return isFirst
    ? { id, type: ELEMENT_TH, children, cellType: { kind: 'string' } }
    : { id, type: ELEMENT_TD, children };
};

const normalizeFormulaColumns = (
  editor: Editor,
  [table, tablePath]: NodeEntry<TableElement>
) => {
  const [, headerRow, ...dataRows] = table.children;
  if (!tableIsSquare(table)) return false;

  const formulaColumns = headerRow.children.flatMap((th, index) => {
    if (th.cellType?.kind === 'table-formula') {
      return [index];
    }
    return [];
  });

  if (formulaColumns.length === 0) {
    return false;
  }

  // Prevent formula columns from being the first column
  if (formulaColumns[0] === 0) {
    for (const rowIndex of indices(table.children)) {
      const newCellPath = [...tablePath, rowIndex, 0];

      if (Editor.hasPath(editor, newCellPath)) {
        const newCell = getBlankCell(rowIndex === 0);

        Transforms.insertNodes(editor, [newCell], { at: newCellPath });
      }
    }

    return false;
  }

  for (const [rowIndex, row] of enumerate(dataRows)) {
    for (const cellIndex of formulaColumns) {
      const cell = row.children[cellIndex];

      if (cell.type === ELEMENT_TD && Node.string(cell) !== '') {
        const tdPath = [...tablePath, rowIndex, cellIndex];
        Transforms.insertText(editor, '', { at: tdPath });
      }
    }
  }

  return false;
};

export const normalizeTableFormulas =
  (editor: Editor) =>
  (entry: NodeEntry): boolean => {
    const [node] = entry;
    if (!isElement(node) || node.type !== ELEMENT_TABLE) {
      return false;
    }
    if (node.type === ELEMENT_TABLE) {
      return normalizeFormulaColumns(editor, entry as NodeEntry<TableElement>);
    }
    return false;
  };

export const createNormalizeTableFormulasPlugin = createNormalizerPluginFactory(
  {
    name: 'NORMALIZE_TABLE_FORMULAS_PLUGIN',
    plugin: normalizeTableFormulas,
  }
);
