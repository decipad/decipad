import { Result } from '@decipad/computer';
import { css } from '@emotion/react';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';

type MagicNumberProps = {
  readonly result?: Result | null;
  readonly loadingState?: boolean;
};

export const MagicNumber = ({
  result,
  loadingState = false,
}: MagicNumberProps): ReturnType<React.FC> => {
  return (
    <span
      css={css({
        display: 'inline-flex',
      })}
    >
      <span
        title={result ? result.value?.toString() : 'Loading'}
        contentEditable={false}
      >
        {result && !loadingState ? (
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
      </span>
    </span>
  );
};
