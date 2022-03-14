import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, grey200 } from '../../primitives';
import { blockAlignment } from '../../styles';

const codeBlockStyles = css({
  border: `1px solid ${grey200.rgb}`,

  borderRadius: '12px',
  overflow: 'hidden',

  margin: `${blockAlignment.codeBlock.paddingTop} 0`,
});

const codeStyles = css({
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
