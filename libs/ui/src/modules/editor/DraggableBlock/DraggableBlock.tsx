/* eslint decipad/css-prop-named-variable: 0 */
import { css, SerializedStyles } from '@emotion/react';
import { ComponentProps, FC, ReactNode } from 'react';
import { ConnectDragSource } from 'react-dnd';

import { hideOnPrint, slimBlockWidth } from 'libs/ui/src/styles/editor-layout';
import {
  cssVar,
  largestDesktop,
  mouseMovingOverTransitionDelay,
  shortAnimationDuration,
} from '../../../primitives';
import { blockAlignment, editorLayout } from '../../../styles';
import { EditorBlock } from '../EditorBlock/EditorBlock';
import { NewElementLine } from '../NewElementLine/NewElementLine';

const handleWidth = 16;
const totalSpaceWithGap = handleWidth + editorLayout.gutterGap;

const hiddenEditorBlockStyle = css({
  opacity: '.5',
  transition: 'opacity .2s ease',
});
const hiddenFocusedStyle = css({
  opacity: '1',
  filter: 'unset',
});

export interface DraggableBlockProps
  extends ComponentProps<typeof EditorBlock> {
  readonly isSelected?: boolean;
  readonly isHidden?: boolean;
  readonly isBeingDragged?: boolean;
  readonly dragSource?: ConnectDragSource;
  readonly draggableCss?: SerializedStyles;
  readonly onAdd?: () => void;
  readonly showLine?: boolean;

  readonly children: ReactNode;

  readonly insideLayout?: boolean;
  readonly hasPadding?: boolean;
  readonly isMultipleSelection?: boolean;

  /** Should the icons on the left be centered?
   * Tables for example shouldnt be
   */
  readonly isCentered?: boolean;
  readonly hasPreviousSibling?: boolean;

  readonly elementId?: string;

  readonly DragHandle: ReactNode;
}
// eslint-disable-next-line complexity
export const DraggableBlock = ({
  DragHandle,
  draggableCss,
  isCentered,
  insideLayout,
  isSelected,
  blockKind,
  hasPadding,
  isHidden,
  fullWidth,
  fullHeight,
  elementId,
  isBeingDragged,
  dragSource,
  children,
  onAdd,
  showLine,
  hasPreviousSibling,
  layoutDirection,
  slateAttributes,
  blockRef,
}: DraggableBlockProps): ReturnType<FC> => {
  const { typography } = blockAlignment[blockKind];

  const handleInset = typography
    ? // Align with first line of text in addition to paddingTop
    `calc((
          ${typography.lineHeight}
          -
          ${editorLayout.gutterHandleHeight()}
        ) / 2
      )`
    : 0;

  const handleTransformX = 6;

  const menuOpen = false;

  const showEyeLabel = isHidden && !menuOpen;

  return (
    <EditorBlock
      isHidden={isHidden}
      blockKind={blockKind}
      fullWidth={fullWidth}
      fullHeight={fullHeight}
      layoutDirection={layoutDirection}
      slateAttributes={slateAttributes}
      blockRef={blockRef}
    >
      {DragHandle}
      <div
        css={[
          isHidden ? hiddenEditorBlockStyle : {},
          isHidden ? hideOnPrint : {},
          isSelected || menuOpen ? hiddenFocusedStyle : {},
          hasPadding && { padding: '0.75rem' },
          // Prevent overflow when inside layout
          { minWidth: 0 },
        ]}
        // See LayoutColumn in @decipad/editor-components
        data-draggable-inside
      >
        <div css={selectedBlockStyles(menuOpen, Boolean(fullHeight))}>
          {children}
        </div>
      </div>
    </EditorBlock>
  );
};

const selectedBlockStyles = (menuOpen: boolean, fullHeight: boolean) =>
  css([
    menuOpen && {
      'blockquote, h2, h3, .block-p': {
        backgroundColor: cssVar('backgroundDefault'),
        boxShadow: `0px 0px 0px 100vmin ${cssVar('backgroundDefault')}`,
        clipPath: `inset(0 -8px 0 -8px round 8px)`,
      },
      '.block-table': {
        backgroundColor: cssVar('backgroundDefault'),
        boxShadow: `0px 0px 0px 100vmin ${cssVar('backgroundDefault')}`,
        clipPath: `inset(0 -${largestDesktop.landscape.width}px 0 -20px round 8px)`,
      },
      '.block-code': {
        backgroundColor: cssVar('backgroundDefault'),
        clipPath: `inset(0 -8px 0 -8px round 8px)`,
      },
      '.block-figure': {
        clipPath: `inset(0 -8px 0 -8px round 8px)`,
        filter: 'brightness(0.9)',
      },
      '.block-li': {
        backgroundColor: cssVar('backgroundDefault'),
        boxShadow: `0px 0px 0px 100vmin ${cssVar('backgroundDefault')}`,
        clipPath: 'inset(-2px -8px -2px -8px round 8px)',
      },
    },
    fullHeight && { height: '100%' },
  ]);
