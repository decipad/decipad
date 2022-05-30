import { FC } from 'react';
import type { Result } from '@decipad/computer';
import { organisms } from '../..';
import { ErrorMessage } from '../../atoms';

export interface ColumnAggregation {
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

export interface SmartRowProps {
  aggregationType?: string;
  aggregation?: ColumnAggregation | Error;
}

export function SmartCell({
  aggregation = {},
  aggregationType,
}: SmartRowProps): ReturnType<FC> {
  if (aggregation instanceof Error) {
    return (
      <td>
        <ErrorMessage message={aggregation.message}></ErrorMessage>
      </td>
    );
  }
  const { type, value } = aggregation;
  return (
    <td>
      <>
        {(aggregationType && `${aggregationType}: `) || null}
        {type && value && (
          <organisms.CodeResult variant="inline" type={type} value={value} />
        )}
      </>
    </td>
  );
}
