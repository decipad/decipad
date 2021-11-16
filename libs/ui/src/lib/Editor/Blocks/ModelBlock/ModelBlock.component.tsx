import { Children } from 'react';
import { PlatePluginComponent } from '@udecode/plate';
import { css } from '@emotion/react';
import { useResults } from '@decipad/ui';
import { InlineCodeResult } from '../../../../organisms';
import { Result } from '../Result/Result.component';
import { code, cssVar } from '../../../../primitives';

const codeBlockStyles = css(code, {
  backgroundColor: 'rgba(240, 240, 242, 0.2)',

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

export const ModelBlockElement: PlatePluginComponent = ({
  attributes,
  children,
  element,
}) => {
  const { id: blockId = '' } = element;
  const { blockResults } = useResults();
  const block = blockResults[blockId];

  const rows = Children.count(children) + 1;

  return (
    <div>
      <div spellCheck={false}>
        <pre css={[codeBlockStyles, getGridStyles(rows)]} {...attributes}>
          {children}
          {block != null &&
            block.results.map(({ statementIndex, value, valueType }) => (
              <InlineCodeResult
                key={statementIndex}
                blockId={blockId}
                statementIndex={statementIndex}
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
