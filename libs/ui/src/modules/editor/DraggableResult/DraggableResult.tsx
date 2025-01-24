/* eslint decipad/css-prop-named-variable: 0 */
import { type FC, type DragEvent, useCallback, useState } from 'react';
import { css } from '@emotion/react';
import type { Result } from '@decipad/language-interfaces';
import { AnyElement } from '@decipad/editor-types';
import { antiwiggle, cssVar, p12Medium, wiggle } from '../../../primitives';
import { CodeResult } from '../CodeResult/CodeResult';

const draggableResultStyles = css({
  display: 'flex',
  alignItems: 'center',
  whiteSpace: 'nowrap',
  maxWidth: '166px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  gap: '4px',
});

const canGrabStyles = css({
  cursor: 'grab',

  ':hover': {
    animation: `${antiwiggle} 0.5s ease-in-out`,
  },

  ':hover:after': {
    backgroundColor: 'blue',
    animation: `${wiggle} 0.5s ease-in-out`,
  },
});

const grabbingStyles = css({
  cursor: 'grabbing',
});

const labelStyles = css(p12Medium, {
  color: cssVar('textDisabled'),
});

interface DraggableResultProps {
  label?: string;
  result?: Result.Result;
  element?: AnyElement;
  onDragStart?: (ev: DragEvent) => void;
  onDragEnd?: (ev: DragEvent) => void;
}

export const DraggableResult: FC<DraggableResultProps> = ({
  label,
  result,
  element,
  onDragStart,
  onDragEnd,
}) => {
  const [dragging, setDragging] = useState(false);
  const onLocalDragStart = useCallback(
    (ev: DragEvent) => {
      setDragging(true);
      onDragStart?.(ev);
    },
    [onDragStart]
  );

  const onLocalDragEnd = useCallback(
    (ev: DragEvent) => {
      setDragging(false);
      onDragEnd?.(ev);
    },
    [onDragEnd]
  );

  return (
    <output
      draggable
      css={[draggableResultStyles, canGrabStyles, dragging && grabbingStyles]}
      onDragStart={onLocalDragStart}
      onDragEnd={onLocalDragEnd}
      contentEditable={false}
    >
      <span css={labelStyles}>{(label && `${label}: `) || null}</span>
      {result ? (
        <CodeResult
          tooltip={false}
          variant="inline"
          {...result}
          element={element}
        />
      ) : null}
    </output>
  );
};
