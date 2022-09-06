import { BlockIsActiveProvider } from '@decipad/react-contexts';
import { FC, Fragment, ReactNode, RefObject, useState } from 'react';
import { ConnectDragSource } from 'react-dnd';
import { css, SerializedStyles } from '@emotion/react';
import { BlockDragHandle } from '..';
import { DropLine, EditorBlock } from '../../atoms';
import {
  mouseMovingOverTransitionDelay,
  Opacity,
  shortAnimationDuration,
} from '../../primitives';
import { blockAlignment, editorLayout } from '../../styles';

const handleAndMenuReservedSpace = 172;
const totalSpaceWithGap = handleAndMenuReservedSpace + editorLayout.gutterGap;

export const draggingOpacity: Opacity = 0.4;

const blockWrapperStyle = css({ position: 'relative' });
const dropLineStyle = css({ position: 'absolute', width: '100%' });
const verticalDropLineStyle = css({ width: 'auto', height: '100%', top: 0 });

const leftDropLineStyle = css({ left: 0 });
const rightDropLineStyle = css({ right: 0 });

interface DraggableBlockProps {
  readonly isBeingDragged?: boolean;
  readonly dropLine?: 'top' | 'bottom' | 'left' | 'right';

  readonly dragSource?: ConnectDragSource;
  readonly blockRef?: RefObject<HTMLDivElement>;
  readonly previewRef?: RefObject<HTMLDivElement>;

  readonly draggableCss?: SerializedStyles;

  readonly onDelete?: (() => void) | false;

  readonly blockKind: keyof typeof blockAlignment;
  readonly children: ReactNode;
}
export const DraggableBlock = ({
  isBeingDragged = false,
  dropLine,

  dragSource,
  blockRef,
  previewRef,

  draggableCss,

  onDelete,

  blockKind,
  children,
}: DraggableBlockProps): ReturnType<FC> => {
  const [menuOpen, setMenuOpen] = useState(false);
  const BlockActiveProvider = menuOpen ? BlockIsActiveProvider : Fragment;

  const { paddingTop, typography } = blockAlignment[blockKind];

  const editorBlock = (
    <EditorBlock blockKind={blockKind}>
      <div
        css={{
          display: 'grid',
          gridTemplateColumns: `${handleAndMenuReservedSpace}px minmax(0, 1fr)`,
          gridColumnGap: `${editorLayout.gutterGap}px`,

          marginLeft: menuOpen
            ? // -totalSpaceWithGap when the free space on the left ((100vw - 100%) / 2)
              // is greater than totalSpaceWithGap (e.g. desktop); only -gutterGap otherwise
              `clamp(
              -${totalSpaceWithGap}px,
              (
                (100vw - 100%) / 2 - ${totalSpaceWithGap}px
              ) * -9999,
              -${editorLayout.gutterGap}px
            )`
            : `-${totalSpaceWithGap}px`,
          justifyContent: 'end',
          transition: `margin-left ${shortAnimationDuration} ease-out`,
        }}
      >
        <div
          contentEditable={false}
          ref={dragSource}
          css={[
            {
              opacity: menuOpen ? 'unset' : 0,
              '*:hover > &': {
                opacity: 'unset',
              },
              transition: `opacity ${shortAnimationDuration} ease-in-out ${mouseMovingOverTransitionDelay}`,

              paddingTop: typography
                ? // Align with first line of text in addition to paddingTop
                  `calc(
                ${paddingTop}
                +
                (
                  ${typography.lineHeight} * ${typography.fontSize}
                  -
                  ${editorLayout.gutterHandleHeight()}
                ) / 2
              )`
                : paddingTop,

              // Draw over following blocks instead of increasing the current block's height
              height: 0,
            },
            draggableCss,
          ]}
        >
          <BlockDragHandle
            menuOpen={menuOpen}
            onChangeMenuOpen={setMenuOpen}
            onDelete={onDelete}
          />
        </div>
        <div
          css={{ opacity: isBeingDragged ? draggingOpacity : 'unset' }}
          ref={previewRef}
        >
          <BlockActiveProvider>{children}</BlockActiveProvider>
        </div>
      </div>
    </EditorBlock>
  );

  const dropLineEl = (
    <div
      contentEditable={false}
      css={[
        dropLineStyle,
        dropLine === 'left' && [verticalDropLineStyle, leftDropLineStyle],
        dropLine === 'right' && [verticalDropLineStyle, rightDropLineStyle],
      ]}
    >
      <DropLine
        variant={
          dropLine === 'left' || dropLine === 'right' ? 'inline' : 'block'
        }
      />
    </div>
  );

  return (
    <div ref={blockRef} css={blockWrapperStyle}>
      {(dropLine === 'top' || dropLine === 'left') && dropLineEl}
      {editorBlock}
      {(dropLine === 'bottom' || dropLine === 'right') && dropLineEl}
    </div>
  );
};
