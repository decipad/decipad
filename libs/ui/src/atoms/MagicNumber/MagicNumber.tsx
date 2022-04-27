import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';
import { codeBlock } from '../../styles';

const commonStyles = css(codeBlock.variableStyles, {
  padding: '4px 8px',
  borderRadius: '8px',
});

type MagicNumberProps = {
  readonly result?: Result | null;
};

export const MagicNumber = ({
  result,
}: MagicNumberProps): ReturnType<React.FC> => {
  return (
    <div css={css({ position: 'relative', display: 'inline-flex' })}>
      <div
        css={[commonStyles]}
        title={result ? '' : 'Loading'}
        contentEditable={false}
      >
        {result ? (
          <CodeResult variant="inline" {...result} />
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
      </div>
    </div>
  );
};
