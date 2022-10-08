import { useCallback, useState } from 'react';
import { useBlockSelector, useComputer } from '@decipad/react-contexts';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import {
  MyEditor,
  TableCellElement,
  CellValueType,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { inferColumn } from '@decipad/parse';

interface UseColumnInferredTypeResult {
  type?: CellValueType;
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

export const useColumnInferredType = (
  element?: TableHeaderElement
): UseColumnInferredTypeResult => {
  const editor = useTEditorRef();
  const computer = useComputer();
  const [type, setType] = useState<CellValueType | undefined>(
    () => element?.cellType
  );

  const inferColumnType = useCallback(
    async (el: TableHeaderElement): Promise<CellValueType | undefined> => {
      if (el.cellType?.kind !== 'anything') {
        return el.cellType;
      }
      return inferColumn(computer, collectColumnData(editor, el), {
        userType: el.cellType,
      });
    },
    [computer, editor]
  );

  const settleType = useCallback(
    async (tableCell: Promise<CellValueType | undefined>) => {
      const cellType = await tableCell;
      console.log('cellType:', cellType);
      setType(cellType);
    },
    []
  );

  useBlockSelector(element, inferColumnType, {
    callback: settleType,
    selectsPromise: true,
  });

  return { type };
};
