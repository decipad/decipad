/* eslint decipad/css-prop-named-variable: 0 */
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { forwardRef, ReactNode } from 'react';
import { notSmallScreenQuery, p16Regular } from '../../../primitives';
import { blockAlignment } from '../../../styles';
import { slimBlockStyles } from 'libs/ui/src/styles/editor-layout';

// Server as the base vertical space between elements. It's the same height as a 1-liner paragraph.
const defaultVerticalSpacing = `calc(${p16Regular.lineHeight})`;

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
  },
  '&[data-type$=Table] + *': {
    paddingTop: '40px',
  },

  // Layout

  // Remove paddingTop on layout element
  // '&[data-type$=layout]': {
  //   paddingTop: 0,
  // },

  // Remove paddingTop on children of layout
  '[data-type$=layout] &': {
    paddingTop: 0,
  },
});

const isHiddenStyles = css({
  display: 'none',
});

export interface EditorBlockProps {
  readonly blockKind: keyof typeof blockAlignment;
  readonly children: ReactNode;
  readonly isHidden?: boolean;

  /**
   * slim (default): Limit the width of the block.
   *
   * full: Do not limit the width of the block, but do add padding to ensure
   * that the drag handle remains visible.
   *
   * unconstrained: Do not limit the width of the block and do not add
   * padding.
   */
  readonly widthMode?: 'slim' | 'full' | 'unconstrained';

  // This component is one of the main points of contact when integrating between editor and UI. As
  // such, we'll allow it to receive an arbitrary amount of props in order to facilitate said
  // integration.
  readonly [prop: string]: unknown;

  readonly onAnnotation?: () => void;
}

const editorBlockOffset = 30;

export const EditorBlock: React.FC<EditorBlockProps> = forwardRef<
  HTMLDivElement,
  EditorBlockProps
>(({ blockKind, children, isHidden, widthMode = 'slim', ...props }, ref) => {
  const readOnly = useIsEditorReadOnly();

  const widthStyles = {
    slim: slimBlockStyles,
    full: {
      [notSmallScreenQuery]: {
        padding: '0 60px',
      },
    },
    unconstrained: {},
  }[widthMode];

  return (
    <div css={widthStyles}>
      <div
        {...props}
        css={[
          readOnly && isHidden && isHiddenStyles,
          {
            position: 'relative',
            marginLeft: -editorBlockOffset,
            paddingLeft: editorBlockOffset,
            transition: 'all 0.2s ease-out',
          },
          spacingStyles,
        ]}
        data-type={blockKind}
        ref={ref}
      >
        {children}
      </div>
    </div>
  );
});
