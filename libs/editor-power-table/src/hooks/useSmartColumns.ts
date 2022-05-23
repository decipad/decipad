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
  const [selectedAggregationType, setSelectedAggregationType] = useState<
    AggregationKind | undefined
  >();

  useEffect(() => {
    if (selectedAggregationType) {
      // if the column type does not suport the current aggregation,
      // switch to the default aggregation for that column type
      const allowedAggregationTypes = availableAggreationTypesForColumnOf(
        column.type
      );
      if (!allowedAggregationTypes.includes(selectedAggregationType)) {
        setSelectedAggregationType(
          defaultAggregationTypeForColumnOf(column.type)
        );
      }
    }
  }, [column.type, selectedAggregationType]);

  return {
    availableAggregationTypes: availableAggreationTypesForColumnOf(column.type),
    selectedAggregationType:
      selectedAggregationType || defaultAggregationTypeForColumnOf(column.type),
    onChangeAggregationType: setSelectedAggregationType,
    ...maybeAggregate(column, selectedAggregationType),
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
