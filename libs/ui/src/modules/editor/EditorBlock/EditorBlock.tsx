/* eslint decipad/css-prop-named-variable: 0 */
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { hideOnPrint, slimBlockWidth } from 'libs/ui/src/styles/editor-layout';
import { FC, ReactNode, Ref } from 'react';
import { cssVar, p16Regular } from '../../../primitives';
import { blockAlignment, editorLayout } from '../../../styles';
import { ElementAttributes } from '@decipad/editor-types';
import { deciOverflowXStyles, noTrackScrollbarStyles } from 'libs/ui/src/styles/scrollbars';

// Server as the base vertical space between elements. It's the same height as a 1-liner paragraph.
const defaultVerticalSpacing = `calc(${p16Regular.lineHeight})`;
const leftFullWidthValue = `calc((${slimBlockWidth}px - ${cssVar('editorWidth')}) / 2)`;
const widthPadding = `calc((${slimBlockWidth}px - ${cssVar('editorWidth')}) / -2)`; //hacky.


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

    gridColumn: 'span 3',
    width: '100%',

    // This is actually needed.
    // The `noTrackStyles` applies a `position: relative`, which messes with the horizontal overflow,
    // So we must have static positioning here.
    position: 'static',

    // paddingLeft: widthPadding,
    // overflowX: 'hidden',
  },

  '&[data-type$=Table] + *': {
    paddingTop: '40px',
  },

  '[data-type$=layout] &': {
    paddingTop: 0,
  },
});

const isHiddenStyles = css(noTrackScrollbarStyles, spacingStyles, {
  position: 'relative',
  transition: 'all 0.2s ease-out',

  width: slimBlockWidth,

  gridColumn: 2,

  '&[data-fullwidth=true]': {
    width: '100%',

    gridColumnStart: '1',
    gridColumn: 'span 3',

    paddingLeft: '64px',
    paddingRight: '64px',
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

  'data-testId'?: string;

  layoutDirection?: 'rows' | 'columns';
  contentEditable?: boolean;
  slateAttributes?: ElementAttributes;
  blockRef?: Ref<HTMLDivElement>;
};

export const EditorBlock: FC<EditorBlockProps> = ({
  blockKind,
  children,
  isHidden,
  fullWidth,
  fullHeight,
  'data-testId': dataTestId,
  layoutDirection,
  contentEditable,
  slateAttributes,
  blockRef,
}) => {
  const readOnly = useIsEditorReadOnly(); // TODO: move this upwards.

  const additionalHtmlProps: { [key: string]: any } = slateAttributes ?? {};
  if (dataTestId != null) {
    additionalHtmlProps['data-testid'] = dataTestId;
  }

  if (contentEditable != null) {
    additionalHtmlProps.contentEditable = contentEditable;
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
      {children}
    </div>
  );
};
