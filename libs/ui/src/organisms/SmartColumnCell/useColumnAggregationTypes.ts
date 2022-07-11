import { Path } from 'slate';
import { useTableColumnFormulaResultForColumn } from '@decipad/react-contexts';
import { useMemo } from 'react';
import { Result } from '@decipad/language';
import {
  AggregationType,
  columnAggregationTypes,
} from './columnAggregationTypes';
import { Column } from '../../types';

interface UseAggregationTypeProps {
  column: Column;
  tablePath?: Path;
  columnIndex: number;
}

const cellType = (column: Column, result: Result.Result): Column => {
  if (result.type.kind === 'column') {
    return {
      name: column.name,
      cellType: result.type.cellType as Column['cellType'],
    };
  }
  return column;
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
