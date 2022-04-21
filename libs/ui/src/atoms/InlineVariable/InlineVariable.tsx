import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Loading, Refresh } from '../../icons';
import { CodeResult } from '../../organisms';
import {
  baseSwatches,
  OpaqueColor,
  transparency,
  shortAnimationDuration,
  offWhite,
} from '../../primitives';
import { codeBlock } from '../../styles';

const commonStyles = css(codeBlock.variableStyles, {
  padding: '4px 8px',
  borderRadius: '8px',
});

const iconWrapperStyles = css({
  alignSelf: 'center',
  display: 'grid',

  height: '16px',
  width: '16px',

  cursor: 'pointer',
});

const topWrapper = css({
  display: 'inline-flex',
  gap: '4px',

  '*:hover > &': {
    transform: `translateY(-75%)`,
    transition: `transform ${shortAnimationDuration} ease-in`,
  },
});

const bottomWrapper = css({
  position: 'absolute',

  width: '95%',
  left: '2.5%',

  overflow: 'hidden',
  textAlign: 'center',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

type InlineVariableProps = {
  readonly children: ReactNode;
  readonly color?: OpaqueColor;
  readonly result?: Result | null;
  readonly Icon?: () => ReturnType<FC>;
  readonly hideVariable: boolean;
};

export const InlineVariable = ({
  children,
  color = baseSwatches.Catskill,
  result,
  hideVariable = false,
  Icon = Refresh,
}: InlineVariableProps): ReturnType<React.FC> => {
  return (
    <div css={css({ position: 'relative', display: 'inline-flex' })}>
      <code
        css={[
          commonStyles,
          { backgroundColor: color.rgb },
          topWrapper,
          { zIndex: hideVariable ? -1 : 1 },
        ]}
      >
        <span css={iconWrapperStyles} contentEditable={false}>
          <Icon />
        </span>
        <span>{children}</span>
      </code>
      <div
        css={[
          commonStyles,
          {
            backgroundColor: hideVariable
              ? offWhite.rgb
              : transparency(color, 0.4).rgba,
          },
          bottomWrapper,
        ]}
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
