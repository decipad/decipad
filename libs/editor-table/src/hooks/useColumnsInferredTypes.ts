import { useCallback, useState } from 'react';
import { useComputer } from '@decipad/react-contexts';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import {
  MyEditor,
  TableCellElement,
  CellValueType,
  TableElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { inferColumn } from '@decipad/parse';
import { useBlockSelector } from '@decipad/editor-utils';

interface UseColumnInferredTypeResult {
  types: CellValueType[];
}

const collectColumnData = (
  editor: MyEditor,
  element: TableHeaderElement
): string[] => {
  const columnData: string[] = [];
  const path = findNodePath(editor, element);
  if (path) {
    const tablePath = path?.slice(0, -2);
    const columnIndex = path[path.length - 1];
    let rowIndex = 0;
    let columnEnded = false;
    while (!columnEnded) {
      const dataPath = [...tablePath, rowIndex + 2, columnIndex];
      const node = getNode<TableCellElement>(editor, dataPath);
      if (!node) {
        columnEnded = true;
      } else {
        columnData.push(getNodeString(node));
      }
      rowIndex += 1;
    }
  }
  return columnData;
};

const collectColumnsData = (
  editor: MyEditor,
  element: TableElement
): string[][] => {
  const headerRow = element.children[1];
  return headerRow.children.map((th) => collectColumnData(editor, th));
};

export const useColumnsInferredTypes = (
  element: TableElement
): UseColumnInferredTypeResult => {
  const computer = useComputer();
  const [types, setTypes] = useState<CellValueType[]>(() =>
    element.children[1].children.map((th) => th.cellType)
  );

  const editor = useTEditorRef();
  const inferColumnsTypes = useCallback(
    (table: TableElement): Promise<CellValueType[]> => {
      const columnsData = collectColumnsData(editor, table);
      const headerCells = table.children[1].children;
      return Promise.all(
        columnsData.map((columnData, columnIndex) =>
          inferColumn(computer, columnData, {
            userType: headerCells[columnIndex]?.cellType,
          })
        )
      );
    },
    [computer, editor]
  );

  const settleColumnTypes = useCallback(
    async (columnTypes: Promise<CellValueType[]>) => {
      const settledColumnTypes = await columnTypes;
      setTypes(settledColumnTypes);
    },
    []
  );

  useBlockSelector(element, inferColumnsTypes, {
    selectsPromise: true,
    callback: settleColumnTypes,
  });

  return { types };
};
