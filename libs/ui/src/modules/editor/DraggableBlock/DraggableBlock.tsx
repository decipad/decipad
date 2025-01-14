/* eslint decipad/css-prop-named-variable: 0 */
import { css, SerializedStyles } from '@emotion/react';
import { ComponentProps, FC, ReactNode, Ref } from 'react';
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

export const DRAGGABLE_BLOCK_DIV = 'draggable-block-div';

export interface DraggableBlockProps
  extends ComponentProps<typeof EditorBlock> {
  readonly isSelected?: boolean;
  readonly isHidden?: boolean;
  readonly isBeingDragged?: boolean;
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
  readonly ContextualActions: ReactNode;

  readonly previewHtmlRef?: Ref<HTMLDivElement>
}
// eslint-disable-next-line complexity
export const DraggableBlock = ({
  DragHandle,
  ContextualActions,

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
  children,
  onAdd,
  showLine,
  hasPreviousSibling,
  layoutDirection,
  slateAttributes,
  blockRef,
  previewHtmlRef,
}: DraggableBlockProps): ReturnType<FC> => {
  return (
    <EditorBlock
      isHidden={isHidden}
      blockKind={blockKind}
      fullWidth={fullWidth}
      fullHeight={fullHeight}
      layoutDirection={layoutDirection}
      slateAttributes={slateAttributes}
      blockRef={blockRef}
      elementId={elementId}
    >
      {DragHandle}
      <div
        ref={previewHtmlRef}
        css={[
          draggableCss,
          isHidden ? hiddenEditorBlockStyle : {},
          isHidden ? hideOnPrint : {},
          isSelected ? hiddenFocusedStyle : {},
          hasPadding && { padding: '0.75rem' },
          fullWidth && { gridColumn: 'span 3' },
          // Prevent overflow when inside layout
          { minWidth: 0 },
        ]}
        className={DRAGGABLE_BLOCK_DIV}
        // See LayoutColumn in @decipad/editor-components
        data-draggable-inside
      >
        {children}
      </div>
      {ContextualActions}
    </EditorBlock>
  );
};
