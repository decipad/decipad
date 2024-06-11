/* eslint decipad/css-prop-named-variable: 0 */
import { RefObject } from 'react';
import { DragHandle } from '../../../icons';
import { slimBlockWidth } from '../../../styles/editor-layout';
import { handleStyle } from '../BlockDragHandle/BlockDragHandle';
import type { XYCoord } from 'react-dnd';

export interface DraggableBlockOverlayProps {
  previewHtmlRef: RefObject<HTMLDivElement>;
  position: XYCoord;
  showDragHandle: boolean;
}

export const DraggableBlockOverlay = ({
  previewHtmlRef,
  position,
  showDragHandle,
}: DraggableBlockOverlayProps) => {
  return (
    <div
      css={{
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: 2000,
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
      }}
    >
      <div
        // https://emotion.sh/docs/best-practices#use-the-style-prop-for-dynamic-styles
        style={{
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
      >
        <div
          css={{
            display: 'flex',
            alignItems: 'start',
            gap: 16,
            transform: 'rotate(1deg)',
            transformOrigin: '0 0',
          }}
        >
          <div
            css={[
              handleStyle,
              {
                marginTop: 'calc((1.5rem - 1.125rem) / 2)',
                visibility: showDragHandle ? 'visible' : 'hidden',
              },
            ]}
          >
            <DragHandle />
          </div>

          <div
            dangerouslySetInnerHTML={{
              __html: previewHtmlRef.current?.innerHTML ?? '',
            }}
            css={{ maxWidth: slimBlockWidth, width: '100%' }}
          />
        </div>
      </div>
    </div>
  );
};
