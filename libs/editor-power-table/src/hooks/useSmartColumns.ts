import { Result } from '@decipad/computer';
import { useEffect, useState } from 'react';
import { AggregationKind } from '../types';
import { availableAggreationTypesForColumnOf } from '../utils/availableAggreationTypesForColumnOf';
import { defaultAggregationTypeForColumnOf } from '../utils/defaultAggregationTypeForColumnOf';
import { maybeAggregate } from '../utils/maybeAggregate';

export interface ColumnAggregation {
  availableAggregationTypes: AggregationKind[];
  selectedAggregationType?: AggregationKind;
  onChangeAggregationType: (aggregationType: AggregationKind) => void;
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

const useSmartColumnAggregation = (
  column: Result.Result
): ColumnAggregation => {
  if (column.type.kind !== 'column') {
    throw new Error('Expected column to be of type column');
  }
  const columnCellType = column.type.cellType;
  const [selectedAggregationType, setSelectedAggregationType] = useState<
    AggregationKind | undefined
  >();

  useEffect(() => {
    if (selectedAggregationType) {
      // if the column type does not suport the current aggregation,
      // switch to the default aggregation for that column type
      const allowedAggregationTypes =
        availableAggreationTypesForColumnOf(columnCellType);
      if (!allowedAggregationTypes.includes(selectedAggregationType)) {
        setSelectedAggregationType(
          defaultAggregationTypeForColumnOf(columnCellType)
        );
      }
    }
  }, [columnCellType, selectedAggregationType]);

  return {
    availableAggregationTypes:
      availableAggreationTypesForColumnOf(columnCellType),
    selectedAggregationType:
      selectedAggregationType ||
      defaultAggregationTypeForColumnOf(columnCellType),
    onChangeAggregationType: setSelectedAggregationType,
    ...maybeAggregate(
      column as Result.Result<'column'>,
      selectedAggregationType
    ),
  };
};

export interface UseSmartColumnReturn {
  columnAggregations: ColumnAggregation[];
}

export const useSmartColumns = (
  columns: Result.Result[]
): UseSmartColumnReturn => {
  return {
    columnAggregations: columns.map(useSmartColumnAggregation),
  };
};
