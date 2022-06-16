import { FC, useCallback } from 'react';
import { css } from '@emotion/react';
import type { AST, Result } from '@decipad/computer';
import { noop } from '@decipad/utils';
import { organisms } from '../..';
import { ErrorMessage } from '../../atoms';
import { cssVar, Opacity } from '../../primitives';

const smartCellOpacity: Opacity = 0.4;

const smartCellStyles = css({
  fontSize: '75%',
  opacity: smartCellOpacity,
  whiteSpace: 'nowrap',
});

const hoverCellStyles = css({
  backgroundColor: cssVar('highlightColor'),
});

const labelStyles = css({
  marginLeft: '1rem',
});

const draggableCellStyles = css({
  userSelect: 'all',
  cursor: 'grab',
});

export interface ColumnAggregation {
  type?: Result.Result['type'];
  value?: Result.Result['value'];
}

export interface SmartRowProps {
  aggregationType?: string;
  aggregation?: ColumnAggregation | Error;
  aggregationExpression?: AST.Expression;
  rowSpan?: number;
  colSpan?: number;
  onHover?: (hover: boolean) => void;
  hover?: boolean;
  draggable?: boolean;
  // TODO: should be an AST expression node
  onDragStartExpression?: (expression: AST.Expression) => void;
}

export function SmartCell({
  aggregation = {},
  aggregationType,
  rowSpan = 1,
  colSpan = 1,
  hover = false,
  draggable = false,
  aggregationExpression,
  onHover = noop,
  onDragStartExpression = noop,
}: SmartRowProps): ReturnType<FC> {
  const onMouseOver = useCallback(() => onHover(true), [onHover]);
  const onMouseOut = useCallback(() => onHover(false), [onHover]);
  const onDragStartExpressionCallback = useCallback(
    () => aggregationExpression && onDragStartExpression(aggregationExpression),
    [aggregationExpression, onDragStartExpression]
  );

  if (aggregation instanceof Error) {
    return (
      <td rowSpan={rowSpan} colSpan={colSpan}>
        <ErrorMessage message={aggregation.message}></ErrorMessage>
      </td>
    );
  }
  const { type, value } = aggregation;
  return (
    <td
      css={[
        smartCellStyles,
        hover && hoverCellStyles,
        draggable && draggableCellStyles,
      ]}
      rowSpan={rowSpan}
      colSpan={colSpan}
      onMouseOver={onMouseOver}
      onMouseOut={onMouseOut}
      draggable={draggable}
      onDragStart={(draggable && onDragStartExpressionCallback) || false}
    >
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
