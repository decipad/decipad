import { useComputer } from '@decipad/react-contexts';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import {
  MyEditor,
  TableCellElement,
  CellValueType,
  TableHeaderElement,
} from '@decipad/editor-types';
import { inferColumn } from '@decipad/parse';
import { Computer } from '@decipad/computer';
import { useCallback } from 'react';
import { useEditorChange } from '@decipad/editor-hooks';
import { useResolved } from '@decipad/react-utils';

type UseColumnInferredTypeResult = CellValueType | undefined;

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

export const getColumnInferredType = async (
  editor: MyEditor,
  computer: Computer,
  element?: TableHeaderElement
): Promise<UseColumnInferredTypeResult | undefined> => {
  if (element && element.cellType?.kind !== 'anything') {
    return element.cellType;
  }
  const inferredType =
    element &&
    (await inferColumn(computer, collectColumnData(editor, element), {
      userType: element.cellType,
    }));

  return inferredType;
};

export const useColumnInferredType = (
  element?: TableHeaderElement
): UseColumnInferredTypeResult => {
  const computer = useComputer();
  return useResolved(
    useEditorChange(
      useCallback(
        (editor: MyEditor) => getColumnInferredType(editor, computer, element),
        [computer, element]
      )
    )
  );
};
