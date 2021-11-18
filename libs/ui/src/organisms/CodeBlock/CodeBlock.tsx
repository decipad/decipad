import { Children, FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { useResults } from '@decipad/ui';
import { AST } from '@decipad/language';
import { InlineCodeResult } from '..';
import { Result } from '../../lib/Editor/Blocks/Result/Result.component';
import { code, cssVar, grey200, transparency } from '../../primitives';
import { SlateElementProps } from '../../utils';

const codeBlockStyles = css(code, {
  backgroundColor: transparency(grey200, 0.08).rgba,

  border: `1px solid ${cssVar('strongHighlightColor')}`,
  borderRadius: '16px',

  padding: '14px 12px',
  margin: '16px 0',
});

function getGridStyles(rows: number) {
  return css({
    display: 'grid',
    gridAutoFlow: 'column',
    gridGap: '0 5%',
    gridTemplateColumns: '70% 25%',
    gridTemplateRows: `repeat(${rows}, min-content)`,
  });
}

interface CodeBlockProps extends SlateElementProps {
  readonly blockId: string;
  readonly children: ReactNode;
  readonly getStatement?: (statementIndex: number) => AST.Statement | null;
}

export const CodeBlock = ({
  blockId,
  children,
  getStatement = () => null,
  slateAttrs,
}: CodeBlockProps): ReturnType<FC> => {
  const { blockResults } = useResults();
  const block = blockResults[blockId];

  const rows = Children.count(children);

  return (
    <div>
      <div spellCheck={false}>
        <pre css={[codeBlockStyles, getGridStyles(rows)]} {...slateAttrs}>
          {children}
          {block != null &&
            block.results.map(({ statementIndex, value, valueType }) => (
              <InlineCodeResult
                key={statementIndex}
                statement={getStatement(statementIndex)}
                value={value}
                type={valueType}
              />
            ))}
        </pre>
      </div>
      {blockId && <Result blockId={blockId} />}
    </div>
  );
};
