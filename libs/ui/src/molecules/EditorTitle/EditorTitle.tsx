/* eslint-disable jsx-a11y/role-supports-aria-props */

import { FC, ReactNode, useRef } from 'react';
import { css } from '@emotion/react';
import { Divider } from '../../atoms';
import { cssVar, display } from '../../primitives';
import { MyEditor } from '@decipad/editor-types';
import { ReactEditor } from 'slate-react';

interface EditorTitleProps {
  readonly children: ReactNode;
  /**
   * Note: Since this is not a plain-text element like an `<input>`,
   * it is up to the consumer to ensure the placeholder is removed
   * when there is content in the children that it could overlap with.
   */
  readonly placeholder?: string;
  mainEditor?: MyEditor;
}

export const EditorTitle: FC<EditorTitleProps> = ({
  children,
  placeholder,
  mainEditor,
}) => {
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <div css={wrapperStyles} tabIndex={-1}>
      <div tabIndex={-1}>
        <h1
          role="textbox"
          aria-placeholder={placeholder}
          data-testid="editor-title"
          tabIndex={0}
          ref={title}
          onClick={() => {
            // make onKeyDown fire first time
            title.current?.focus();
          }}
          onKeyDown={(e) => {
            if (!e.shiftKey && e.key === 'Tab' && mainEditor) {
              e.preventDefault();
              ReactEditor.focus(mainEditor as any);
              mainEditor.setSelection({
                anchor: { path: [0, 0], offset: 0 },
                focus: { path: [0, 0], offset: 0 },
              });
            }
          }}
        >
          {children}
        </h1>
      </div>
      <div contentEditable={false}>
        <Divider />
      </div>
    </div>
  );
};

const wrapperStyles = css({
  display: 'grid',
  rowGap: '24px',
  h1: css(display, {
    cursor: 'text',
    display: 'grid',
    wordBreak: 'break-word',
    '> span, ::before': {
      gridArea: '1 / 1',
    },

    '::before': {
      ...display,
      color: cssVar('textSubdued'),
      pointerEvents: 'none',
      content: 'attr(aria-placeholder)',
    },
  }),
});
