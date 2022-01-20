import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { code, cssVar, grey250 } from '../../primitives';

const codeBlockStyles = css(code, {
  border: `1px solid ${grey250.rgb}`,

  borderRadius: '12px',
  overflow: 'hidden',

  margin: '16px 0',
});

const codeStyles = css(code, {
  backgroundColor: cssVar('backgroundColor'),

  display: 'grid',
  gridGap: '4px',

  padding: '4px 8px',
});

interface CodeBlockProps {
  readonly blockId?: string;
  readonly children?: ReactNode;
}

export const CodeBlock = ({ children }: CodeBlockProps): ReturnType<FC> => {
  return (
    <div>
      <section css={codeBlockStyles} spellCheck={false}>
        <pre css={codeStyles}>{children}</pre>
      </section>
    </div>
  );
};
