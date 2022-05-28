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
  columnAggregations: ColumnAggregation<T>[];
}

export function SmartRow<T extends string = string>({
  columnAggregations,
}: SmartRowProps<T>): ReturnType<FC> {
  return (
    <>
      {columnAggregations.map((aggregation, index) => {
        const {
          availableAggregationTypes,
          selectedAggregationType,
          onChangeAggregationType,
        } = aggregation;
        return (
          <td key={index}>
            <>
              <molecules.LabeledSelect
                key={`ls-${index}`}
                label="choose"
                options={availableAggregationTypes}
                value={selectedAggregationType}
                onChange={onChangeAggregationType}
              ></molecules.LabeledSelect>
              {aggregation.type && aggregation.value && (
                <organisms.CodeResult
                  key={`cr-${index}`}
                  variant="inline"
                  type={aggregation.type}
                  value={aggregation.value}
                />
              )}
            </>
          </td>
        );
      })}
    </>
  );
}
