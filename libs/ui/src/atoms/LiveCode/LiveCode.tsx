import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Bolt } from '../../icons';
import { cssVar, p10Medium, p12Medium, setCssVar } from '../../primitives';

type LiveCodeProps = {
  readonly children?: ReactNode;
  readonly error?: Error;
  readonly loading?: boolean;
};

export const LiveCode = ({ children }: LiveCodeProps) => {
  return (
    <div css={liveCodeWrapperStyles}>
      <div css={liveInputStyles}>{children}</div>
      <div css={labelStyles}>
        <span css={liveIconStyles}>
          <Bolt />
        </span>
        <span css={liveSpanStyles}>LIVE CODE</span>
      </div>
    </div>
  );
};

const liveCodeWrapperStyles = css({
  display: 'flex',
  gap: 2,
  backgroundColor: cssVar('highlightColor'),
  padding: '2px 2px 2px 6px',
  width: 'fit-content',
  marginBottom: 8,
  borderRadius: 6,
});

const liveInputStyles = css(p12Medium, {
  display: 'flex',
  padding: '0px 4px',
  alignItems: 'center',
  color: cssVar('normalTextColor'),
});
const labelStyles = css(p10Medium, {
  display: 'flex',
  color: cssVar('liveDataIconDarkStrokeColor'),
  backgroundColor: cssVar('liveDataWeakBackgroundColor'),
  borderRadius: 4,
  alignItems: 'center',
  padding: 2,
});

const liveIconStyles = css({
  ...setCssVar('currentTextColor', cssVar('liveDataIconDarkStrokeColor')),
  height: 16,
  width: 16,
});

const liveSpanStyles = css({
  paddingRight: 2,
});
