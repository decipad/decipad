import { useCallback, useMemo, useState } from 'react';
import { useComputer } from '@decipad/react-contexts';
import {
  findNodePath,
  getAboveNode,
  getNode,
  getNodeString,
} from '@udecode/plate';
import {
  MyEditor,
  TableCellElement,
  CellValueType,
  TableHeaderElement,
  useTEditorRef,
  TableElement,
  ELEMENT_TABLE,
} from '@decipad/editor-types';
import { inferColumn } from '@decipad/parse';
import { useBlockSelector } from '@decipad/editor-utils';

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

  const inferColumnType = useCallback(async (): Promise<
    CellValueType | undefined
  > => {
    if (!element) {
      return { kind: 'anything' };
    }
    if (element.cellType?.kind !== 'anything') {
      return element.cellType;
    }
    return inferColumn(computer, collectColumnData(editor, element), {
      userType: element.cellType,
    });
  }, [computer, editor, element]);

  const settleType = useCallback(
    async (tableCell: Promise<CellValueType | undefined>) => {
      const cellType = await tableCell;
      setType(cellType);
    },
    []
  );

  const tableBlockId = useMemo(() => {
    const path = element && findNodePath(editor, element);
    if (path) {
      const table = getAboveNode<TableElement>(editor, {
        at: path,
        match: { type: ELEMENT_TABLE },
      });
      return table?.[0].id;
    }
    return undefined;
  }, [editor, element]);

  useBlockSelector(tableBlockId, inferColumnType, {
    callback: settleType,
    selectsPromise: true,
  });

  return { type };
};
