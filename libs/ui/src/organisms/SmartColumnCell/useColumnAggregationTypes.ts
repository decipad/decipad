import { Path } from 'slate';
import { TableColumn } from '@decipad/editor-types';
import { useTableColumnFormulaResultForColumn } from '@decipad/react-contexts';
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

export const useColumnAggregationTypes = ({
  column,
  columnIndex,
}: UseAggregationTypeProps): AggregationType[] => {
  const formulaResult = useTableColumnFormulaResultForColumn(columnIndex);
  console.log({ formulaResult });
  if (formulaResult) {
    // it's a forumla, so we must infer the column type
    return columnAggregationTypes({
      ...column,
      cellType: formulaResult.type as unknown as TableColumn['cellType'],
    });
  }

  return columnAggregationTypes(column);
};
