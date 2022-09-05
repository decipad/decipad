import { useCallback, useState } from 'react';
import { useEditorChange } from '@decipad/react-contexts';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import {
  MyEditor,
  TableCellElement,
  TableCellSuperType,
  TableCellType,
  TableHeaderElement,
} from '@decipad/editor-types';
import { inferColumn } from '@decipad/parse';

interface UseColumnInferredTypeResult {
  type: TableCellSuperType;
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
  element: TableHeaderElement
): UseColumnInferredTypeResult => {
  const [type, setType] = useState<TableCellSuperType>(() => element.cellType);
  const inferColumnType = useCallback(
    (editor: MyEditor): TableCellType =>
      inferColumn(collectColumnData(editor, element), element.cellType),
    [element]
  );

  useEditorChange(setType, inferColumnType);

  return { type };
};
