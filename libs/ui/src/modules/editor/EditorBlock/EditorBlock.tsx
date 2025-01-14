/* eslint decipad/css-prop-named-variable: 0 */
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { hideOnPrint } from 'libs/ui/src/styles/editor-layout';
import { FC, ReactNode, Ref } from 'react';
import { p16Regular } from '../../../primitives';
import { blockAlignment } from '../../../styles';
import { ElementAttributes } from '@decipad/editor-types';
import { noTrackScrollbarStyles } from 'libs/ui/src/styles/scrollbars';
import { DRAG_HANDLE_CLASS } from '../BlockDragHandle/BlockDragHandle';
import { BLOCK_CONTEXTUAL_ACTIONS } from '../BlockContextualActions/BlockContextualActions';

// Server as the base vertical space between elements. It's the same height as a 1-liner paragraph.
const defaultVerticalSpacing = `calc(${p16Regular.lineHeight})`;

const SLATE_SELECTABLE_DIV = 'slate-selectable';

// TODO: join these together.
const DRAGGABLE_BLOCK_DIV = 'draggable-block-div';

// Here lies the main responsability of this block, to define the edge cases of spacings between
// different components.
const spacingStyles = css({
  paddingTop: defaultVerticalSpacing,
  // Headings
  '&[data-type^=heading] + *': {
    paddingTop: `calc(${defaultVerticalSpacing} / 2)`,
  },
  '&[data-type^=heading] + [data-type=divider] + *': {
    paddingTop: `calc(${defaultVerticalSpacing} / 2)`,
  },

  // Paragraphs
  '&[data-type=paragraph] + [data-type=list]': {
    paddingTop: `8px`,
  },

  // Live integrations
  '&[data-type=live] + *': {
    paddingTop: `40px`,
  },

  '&[data-type=live]': {
    paddingTop: `8px`,
  },

  // Lists
  '&[data-type=list] [data-type=list]': {
    paddingTop: 0,
  },

  // Code Lines
  '&[data-type=codeLine] + [data-type=codeLine]': {
    paddingTop: 0,
  },

  // Code Lines
  '&[data-type=structured] + [data-type=structured]': {
    paddingTop: 0,
  },

  // Tables
  '&[data-type$=Table]': {
    paddingTop: '40px',

    gridColumn: 'span 5',
    width: '100%',

    gridRowGap: '8px',

    // This is actually needed.
    // The `noTrackStyles` applies a `position: relative`, which messes with the horizontal overflow,
    // So we must have static positioning here.
    position: 'static',

    // TODO: extract this out.

    // Refers to this components div
    [`> div:nth-of-type(2).${DRAGGABLE_BLOCK_DIV}`]: {
      display: 'contents',
    },

    [`.${SLATE_SELECTABLE_DIV}`]: {
      display: 'contents',
    },

    [`> div:nth-of-type(1).${DRAG_HANDLE_CLASS}`]: {
      gridColumn: 2,
    },

    [`div:nth-of-type(3).${BLOCK_CONTEXTUAL_ACTIONS}`]: {
      order: 2,
    },
  },

  '&[data-type$=Table] + *': {
    paddingTop: '40px',
  },

  '[data-type$=layout] &': {
    paddingTop: 0,
  },
});

const isHiddenStyles = css(noTrackScrollbarStyles, spacingStyles, {
  display: 'grid',
  gridTemplateColumns: 'subgrid',

  gridColumnStart: 2,
  gridColumnEnd: 5,

  '&[data-type="title"]': {
    gridColumnStart: 3,
    gridColumnEnd: 3,
  },

  [`> div:nth-of-type(1).${DRAG_HANDLE_CLASS}, div:nth-of-type(3).${BLOCK_CONTEXTUAL_ACTIONS}`]: {
    transition: 'opacity ease-in-out 0.2s',
    opacity: 0,
  },

  ':hover': {
    [`> div:nth-of-type(1).${DRAG_HANDLE_CLASS}, div:nth-of-type(3).${BLOCK_CONTEXTUAL_ACTIONS}`]: {
      opacity: 1,
    },
  },

  '&[data-fullwidth=true]': {
    width: '100%',

    gridColumnStart: 1,
    gridColumnEnd: 6,

    [`> div:nth-of-type(2).${DRAGGABLE_BLOCK_DIV}`]: {
      gridColumn: 'span 3',
    },
  },

  '&[data-fullheight="true"]': {
    height: '100%',
  },

  '&[data-hidden="true"]': hideOnPrint,

  '&[data-hidden="true"], [data-readonly="true"]': {
    display: 'none',
  },
});

export type EditorBlockProps = {
  blockKind: keyof typeof blockAlignment;
  children: ReactNode;
  isHidden?: boolean;
  fullWidth?: boolean;
  fullHeight?: boolean;
  elementId?: string;

  'data-testId'?: string;

  layoutDirection?: 'rows' | 'columns';
  contentEditable?: boolean;
  slateAttributes?: ElementAttributes;

  blockRef?: Ref<HTMLDivElement>;
  previewHtmlRef?: Ref<HTMLDivElement>;

  // Refactored from UI Draggable Block

  DragHandle: ReactNode;
  ContextualActions: ReactNode;
};

export const EditorBlock: FC<EditorBlockProps> = ({
  blockKind,
  children,
  isHidden,
  fullWidth,
  fullHeight,
  elementId,
  'data-testId': dataTestId,
  layoutDirection,
  contentEditable,
  slateAttributes,

  blockRef,
  previewHtmlRef,

  DragHandle,
  ContextualActions,
}) => {
  const readOnly = useIsEditorReadOnly(); // TODO: move this upwards.

  const additionalHtmlProps: { [key: string]: any } = slateAttributes ?? {};
  if (dataTestId != null) {
    additionalHtmlProps['data-testid'] = dataTestId;
  }

  if (contentEditable != null) {
    additionalHtmlProps.contentEditable = contentEditable;
  }

  if (elementId != null) {
    additionalHtmlProps['data-element-id'] = elementId;
  }

  return (
    <div
      {...additionalHtmlProps}
      data-readonly={readOnly}
      data-hidden={isHidden}
      data-fullwidth={fullWidth}
      data-fullheight={fullHeight}
      data-type={blockKind}
      data-layout={layoutDirection}
      css={isHiddenStyles}
      ref={blockRef ?? slateAttributes?.ref}
    >
      {DragHandle}
      <div ref={previewHtmlRef} className={DRAGGABLE_BLOCK_DIV} data-draggable-inside>
        {children}
      </div>
      {ContextualActions}
    </div>
  );
};
