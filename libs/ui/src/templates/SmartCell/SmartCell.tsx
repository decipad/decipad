import { FC } from 'react';
import type { Result } from '@decipad/computer';
import { css } from '@emotion/react';
import { organisms } from '../..';
import { ErrorMessage } from '../../atoms';
import { Opacity } from '../../primitives';

const smartCellOpacity: Opacity = 0.8;

const smartCellStyles = css({
  fontSize: '75%',
  opacity: smartCellOpacity,
  whiteSpace: 'nowrap',
});

const labelStyles = css({
  marginLeft: '1rem',
});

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
    <td css={smartCellStyles}>
      <>
        <span css={labelStyles}>
          {(aggregationType && `${aggregationType}: `) || null}
        </span>
        {type && value && (
          <organisms.CodeResult variant="inline" type={type} value={value} />
        )}
      </>
    </td>
  );
}
