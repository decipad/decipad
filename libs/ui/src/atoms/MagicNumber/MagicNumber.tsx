import { Result } from '@decipad/computer';
import { css } from '@emotion/react';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';
import { brand700 } from '../../primitives';

type MagicNumberProps = {
  readonly result?: Result | null;
  readOnly?: boolean;
};

const wrapperStyles = css({
  display: 'inline-flex',
});

const baseCreatorStyles = css({ color: brand700.rgb, cursor: 'pointer' });

export const MagicNumber = ({
  result,
  readOnly = false,
}: MagicNumberProps): ReturnType<React.FC> => {
  return (
    <span css={[wrapperStyles, !readOnly && baseCreatorStyles]}>
      <span
        title={result ? result.value?.toString() : 'Loading'}
        contentEditable={false}
      >
        {result && result.type?.kind !== 'type-error' ? (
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
