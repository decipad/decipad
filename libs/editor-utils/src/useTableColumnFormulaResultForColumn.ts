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
): Result.Result | undefined {
  const editor = useTEditorRef();
  const [rowIndex, colIndex] = findFormulaCoordinates(editor, element);
  const columnResult = useTableColumnFormulaResultForColumn(colIndex);
  return useMemo(
    () =>
      rowIndex != null && columnResult != null
        ? {
            type: columnResult.type,
            value: columnResult.value[colIndex],
          }
        : undefined,
    [colIndex, columnResult, rowIndex]
  );
}

export function useTableColumnFormulaResultForColumn(
  colIndex?: number
): Result.Result<'materialized-column'> | undefined {
  const tableResult = useEditorTableResultContext();
  const columnResultP = useMemo(
    () =>
      tableResult.type.kind === 'table'
        ? getColumnResult(tableResult as Result.Result<'table'>, colIndex)
        : undefined,
    [colIndex, tableResult]
  );
  const columnResult = useResolved(columnResultP);
  return useMemo((): Result.Result<'materialized-column'> | undefined => {
    if (
      tableResult?.type.kind === 'table' &&
      columnResult != null &&
      colIndex != null
    ) {
      return {
        type: {
          kind: 'materialized-column',
          cellType: tableResult.type.columnTypes[colIndex],
          indexedBy: tableResult.type.indexName,
        },
        value: columnResult,
      };
    }
    return undefined;
  }, [colIndex, columnResult, tableResult?.type]);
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
