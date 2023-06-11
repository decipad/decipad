import type { FC, DragEvent } from 'react';
import { css } from '@emotion/react';
import { Result } from '@decipad/computer';
import { AnyElement } from '@decipad/editor-types';
import { cssVar, p12Medium } from '../../primitives';
import { CodeResult } from '../../organisms';

const smartCellLabelStyles = css(p12Medium, {
  color: cssVar('weakerTextColor'),
});

interface AggregationProps {
  aggregationType?: string;
  result?: Result.Result;
  element?: AnyElement;
  onDragStart?: (ev: DragEvent) => void;
  onDragEnd?: (ev: DragEvent) => void;
}

export const Aggregation: FC<AggregationProps> = ({
  aggregationType,
  result,
  element,
  onDragStart,
  onDragEnd,
}) => {
  return (
    <div onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <span css={smartCellLabelStyles}>
        {(aggregationType && `${aggregationType}: `) || null}
      </span>
      {result ? (
        <CodeResult variant="inline" {...result} element={element} />
      ) : null}
    </div>
  );
};
