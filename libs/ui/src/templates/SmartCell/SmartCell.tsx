import { FC } from 'react';
import type { Result } from '@decipad/computer';
import { molecules, organisms } from '../..';

export interface ColumnAggregation<T extends string> {
  availableAggregationTypes: T[];
  selectedAggregationType?: T;
  onChangeAggregationType: (aggregationType: T) => void;
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

export interface SmartRowProps<T extends string> {
  aggregation: ColumnAggregation<T>;
}

export function SmartCell<T extends string = string>({
  aggregation,
}: SmartRowProps<T>): ReturnType<FC> {
  const {
    availableAggregationTypes,
    selectedAggregationType,
    onChangeAggregationType,
    type,
    value,
  } = aggregation;
  return (
    <td>
      <>
        <molecules.LabeledSelect
          label="choose"
          options={availableAggregationTypes}
          value={selectedAggregationType}
          onChange={onChangeAggregationType}
        ></molecules.LabeledSelect>
        {type && value && (
          <organisms.CodeResult variant="inline" type={type} value={value} />
        )}
      </>
    </td>
  );
}
