import { Result } from '@decipad/computer';
import { useEffect, useState } from 'react';
import { SmartProps } from '../components';
import { AggregationKind, SmartRowElement } from '../types';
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
  column: SmartProps['column']
): ColumnAggregation => {
  const { type } = column;
  if (!type) {
    throw new Error('expected type');
  }
  const [selectedAggregationType, setSelectedAggregationType] = useState<
    AggregationKind | undefined
  >();

  useEffect(() => {
    if (selectedAggregationType) {
      // if the column type does not suport the current aggregation,
      // switch to the default aggregation for that column type
      const allowedAggregationTypes = availableAggreationTypesForColumnOf(type);
      if (!allowedAggregationTypes.includes(selectedAggregationType)) {
        setSelectedAggregationType(defaultAggregationTypeForColumnOf(type));
      }
    }
  }, [type, selectedAggregationType]);

  return {
    availableAggregationTypes: availableAggreationTypesForColumnOf(type),
    selectedAggregationType:
      selectedAggregationType || defaultAggregationTypeForColumnOf(type),
    onChangeAggregationType: setSelectedAggregationType,
    ...maybeAggregate(column, selectedAggregationType),
  };
};

export interface UseSmartColumnReturn {
  columnAggregation: ColumnAggregation;
}

export const useSmartColumn = (
  column: SmartRowElement['column']
): UseSmartColumnReturn => {
  return {
    columnAggregation: useSmartColumnAggregation(column),
  };
};
