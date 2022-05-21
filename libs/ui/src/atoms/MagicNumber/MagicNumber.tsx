import { Result } from '@decipad/computer';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { MathJax, MathJaxContext } from 'better-react-mathjax';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';
import { cssVar } from '../../primitives';

type MagicNumberProps = {
  readonly result?: Result | null;
  readOnly?: boolean;
  readonly onClick?: () => void;
  readonly setPointyStyles?: boolean;
};

const wrapperStyles = css({
  display: 'inline-flex',
  cursor: 'pointer',
});

const baseCreatorStyles = css({
  color: cssVar('variableHighlightTextColor'),
});

export const MagicNumber = ({
  result,
  readOnly = false,
  onClick = noop,
}: MagicNumberProps): ReturnType<React.FC> => {
  const config = {
    loader: { load: ['input/asciimath'] },
  };
  return (
    <span
      onClick={onClick}
      css={[wrapperStyles, !readOnly && baseCreatorStyles]}
    >
      <span
        title={result ? result.value?.toString() : 'Loading'}
        contentEditable={false}
      >
        {result && result.type?.kind !== 'type-error' ? (
          <>
            {result.value?.toString().includes('expression:') ? (
              <MathJaxContext config={config}>
                <MathJax>
                  {'`'}
                  {result.value
                    ?.toString()
                    .split('expression:')
                    .pop()
                    ?.toString()}{' '}
                  {'`'}
                </MathJax>
              </MathJaxContext>
            ) : (
              <CodeResult variant="inline" {...result} />
            )}
          </>
        ) : (
          <span
            css={css({
              margin: 'auto',
              '> svg': { height: '16px', display: 'block', margin: '0 auto' },
            })}
          >
            <Loading />
          </span>
        )}
      </span>
    </span>
  );
};
