import { FC } from 'react';
import type { Result } from '@decipad/computer';
import { organisms } from '../..';

export interface ColumnAggregation {
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

export interface SmartRowProps {
  aggregation?: ColumnAggregation;
}

export function SmartCell({ aggregation = {} }: SmartRowProps): ReturnType<FC> {
  const { type, value } = aggregation;
  return (
    <td>
      <>
        {type && value && (
          <organisms.CodeResult variant="inline" type={type} value={value} />
        )}
      </>
    </td>
  );
}
