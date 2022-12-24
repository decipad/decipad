import { DragEvent, FC, useCallback } from 'react';
import { css } from '@emotion/react';
import type { Result } from '@decipad/computer';
import { noop } from '@decipad/utils';
import { ErrorMessage } from '../../atoms';
import { cssVar, p12Medium, p14Medium } from '../../primitives';
import { CodeResult } from '../../organisms';
import { DragHandle } from '../../icons/index';

const smartCellStyles = css(p14Medium, {
  position: 'relative',
  whiteSpace: 'nowrap',
  textAlign: 'left',
  fontWeight: '700',
});

const hoverCellStyles = css({
  backgroundColor: cssVar('highlightColor'),
});

const labelStyles = css(p12Medium, {
  color: cssVar('weakerTextColor'),
  textTransform: 'capitalize',
});

const alignRightStyles = css({
  textAlign: 'right',
});

const globalStyles = css({
  color: cssVar('weakTextColor'),
  backgroundColor: cssVar('highlightColor'),
  fontWeight: 'bold',
});

const draggableStyles = css({
  ':hover': {
    '.drag-handle': {
      display: 'block',
      userSelect: 'auto',
    },
  },
});

export interface ColumnAggregation {
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

export interface SmartRowProps {
  aggregationType?: string;
  result?: Result.Result;
  rowSpan?: number;
  colSpan?: number;
  onHover?: (hover: boolean) => void;
  onDragStart?: (e: DragEvent) => void;
  hover?: boolean;
  alignRight?: boolean;
  global?: boolean;
}

export function SmartCell({
  result,
  aggregationType,
  onDragStart,
  rowSpan = 1,
  colSpan = 1,
  onHover = noop,
  hover = false,
  alignRight = false,
  global = false,
}: SmartRowProps): ReturnType<FC> {
  const onMouseOver = useCallback(() => onHover(true), [onHover]);
  const onMouseOut = useCallback(() => onHover(false), [onHover]);

  if (result instanceof Error) {
    return (
      <td rowSpan={rowSpan} colSpan={colSpan}>
        <ErrorMessage message={result.message}></ErrorMessage>
      </td>
    );
  }

  return (
    <td
      css={[
        smartCellStyles,
        onDragStart && draggableStyles,
        hover && hoverCellStyles,
        alignRight && alignRightStyles,
        global && globalStyles,
      ]}
      rowSpan={rowSpan}
      colSpan={colSpan}
      onMouseOver={onMouseOver}
      onMouseOut={onMouseOut}
    >
      <>
        <div
          contentEditable={false}
          draggable
          onDragStart={onDragStart}
          className={onDragStart && 'drag-handle'}
          css={{
            display: 'none',
            position: 'absolute',
            top: 0,
            right: 0,
            zIndex: 2,
            height: 18,
            width: 18,
            borderRadius: 6,
          }}
        >
          <button
            css={{
              width: '8px',
              height: 9,
              transform: 'translateY(50%)',
              display: 'block',
              margin: 'auto',
              cursor: 'grab',
            }}
          >
            <DragHandle />
          </button>
        </div>

        <span css={labelStyles}>
          {(aggregationType && `${aggregationType}: `) || null}
        </span>
        {result ? <CodeResult variant="inline" {...result} /> : null}
      </>
    </td>
  );
}
