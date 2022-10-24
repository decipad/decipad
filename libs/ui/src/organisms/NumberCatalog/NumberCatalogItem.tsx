import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { formatResultPreview } from '@decipad/format';
import { useDelayedValue } from '@decipad/react-utils';
import { CodeResult } from '../CodeResult/CodeResult';
import {
  grey200,
  p14Bold,
  mouseMovingOverTransitionDelay,
  shortAnimationDuration,
} from '../../primitives';
import { DragHandle } from '../../icons/DragHandle/DragHandle';

interface NumberProps {
  name: string;
  blockId: string;
  onDragStart: SmartRefDragCallback;
}

export const NumberCatalogItem = ({
  name,
  blockId,
  onDragStart,
}: NumberProps) => {
  const undebouncedResult = useComputer().getBlockIdResult$.use(blockId);

  const result = useDelayedValue(
    undebouncedResult,
    undebouncedResult?.result == null
  );

  if (!result?.result) {
    return null;
  }

  const asText = formatResultPreview(result.result);

  return (
    <div
      css={numberItemStyles}
      draggable
      onDragStart={onDragStart({ blockId, asText })}
    >
      <span css={varNameStyles}>{name}</span>{' '}
      <span css={resultStyles}>
        <CodeResult {...result.result} />
      </span>
      <span data-drag-handle css={dragHandleStyles}>
        <DragHandle />
      </span>
    </div>
  );
};

const numberItemStyles = css({
  ...p14Bold,
  padding: '11px 15px 9px',
  borderTop: '1px solid #E5E9F0',
  display: 'flex',
  cursor: 'grab',
  ':hover [data-drag-handle]': {
    opacity: 1,
  },
});

const varNameStyles = css({
  textAlign: 'left',
  verticalAlign: 'top',
  color: '#161F2C',
});

const resultStyles = css({
  textAlign: 'left',
  verticalAlign: 'top',
  pointerEvents: 'none',
  margin: '0 4px',
  color: '#8ccf1f',
});

const dragHandleStyles = css({
  opacity: 0, // shown by numberItemStyles
  width: '1em',
  padding: '2px 1px',
  marginTop: -2,
  marginLeft: 'auto',
  flexShrink: 0,
  boxSizing: 'content-box',
  borderRadius: 4,
  transition: `opacity ${shortAnimationDuration} ease-in-out ${mouseMovingOverTransitionDelay}`,
  backgroundColor: grey200.rgb,
});
