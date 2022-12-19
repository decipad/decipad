import { Path } from 'slate';
import { useMemo } from 'react';
import { Result } from '@decipad/computer';
import { useTableColumnFormulaResultForColumn } from '@decipad/editor-utils';
import {
  AggregationType,
  columnAggregationTypes,
} from '../utils/columnAggregationTypes';
import { TableColumn } from './useTable';

interface UseAggregationTypeProps {
  column: TableColumn;
  tablePath?: Path;
  columnIndex: number;
}

const cellType = (
  column: TableColumn,
  result: Result.Result<'column'>
): TableColumn => {
  return {
    ...column,
    cellType: result.type.cellType,
  };
};

export const useColumnAggregationTypes = ({
  column,
  columnIndex,
}: UseAggregationTypeProps): AggregationType[] => {
  const formulaResult = useTableColumnFormulaResultForColumn(columnIndex);
  return useMemo(
    () =>
      formulaResult
        ? columnAggregationTypes(cellType(column, formulaResult))
        : columnAggregationTypes(column),
    [column, formulaResult]
  );
};
