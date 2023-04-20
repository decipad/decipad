import { findNodePath } from '@udecode/plate';
import { Result } from '@decipad/computer';
import {
  MyReactEditor,
  TableCellElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useEditorTableResultContext } from '@decipad/react-contexts';
import { all } from '@decipad/generator-utils';
import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';

export function useTableColumnFormulaResultForCell(
  element: TableCellElement | TableHeaderElement
): Result.OneResult | undefined {
  const editor = useTEditorRef();
  const [rowIndex, colIndex] = findFormulaCoordinates(editor, element);
  const columnResult = useTableColumnFormulaResultForColumn(colIndex);
  return useMemo(
    () => (rowIndex != null ? columnResult?.[rowIndex] : undefined),
    [columnResult, rowIndex]
  );
}

export function useTableColumnFormulaResultForColumn(
  colIndex?: number
): Result.OneResult[] | undefined {
  const tableResult = useEditorTableResultContext();
  const columnResultP = useMemo(
    () =>
      tableResult.type.kind === 'table'
        ? getColumnResult(tableResult as Result.Result<'table'>, colIndex)
        : undefined,
    [colIndex, tableResult]
  );
  return useResolved(columnResultP);
}

const findFormulaCoordinates = (
  editor: MyReactEditor,
  element: TableCellElement | TableHeaderElement | undefined
) => {
  const path = element && findNodePath(editor, element);
  if (!path) {
    return [undefined, undefined] as const;
  }
  const headerRowCount = 2; // skip caption and column headers
  const rowIndex = path[path.length - 2] - headerRowCount;
  const colIndex = path[path.length - 1];

  return [rowIndex, colIndex] as const;
};

const getColumnResult = (
  result: Result.Result<'table'>,
  columnIndex?: number
): Promise<Result.OneResult[]> | undefined => {
  if (columnIndex != null) {
    const column = result.value[columnIndex];
    if (column) {
      return all(column());
    }
  }
  return undefined;
};
