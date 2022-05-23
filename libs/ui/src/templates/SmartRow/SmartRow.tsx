import { FC } from 'react';
import type { Result } from '@decipad/computer';
import { molecules, organisms } from '../..';

export interface ColumnAggregation {
  availableAggregationTypes: string[];
  selectedAggregationType: string;
  onChangeAggregationType: (aggregationType: string) => void;
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

export interface SmartRowProps {
  columnAggregations: ColumnAggregation[];
}

export function SmartRow({
  columnAggregations,
}: SmartRowProps): ReturnType<FC> {
  return (
    <>
      {columnAggregations.map((aggregation) => {
        const {
          availableAggregationTypes,
          selectedAggregationType,
          onChangeAggregationType,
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
              {aggregation.type && aggregation.value && (
                <organisms.CodeResult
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
