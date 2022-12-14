import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { cssVar, transparency, white } from '../../primitives';

const styles = css({
  display: 'grid',
  gridTemplateColumns: '430px 590px',

  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '32px',

  height: '552px',
  width: '1020px',
  maxWidth: '100%',

  overflow: 'hidden',

  background: `linear-gradient(5.43deg, ${cssVar('backgroundColor')} 31.4%, ${
    transparency(white, 0).rgba
  } 107.35%)`,
});

const leftSideStyles = css({
  padding: '82px 64px',
});
const rightSideStyles = css({
  background: cssVar('highlightColor'),
});

interface AccountSetupProps {
  left: ReactNode;
  right: ReactNode;
}

export const AccountSetup = ({ left, right }: AccountSetupProps) => {
  return (
    <div css={styles}>
      <div css={leftSideStyles}>{left}</div>
      <div css={rightSideStyles}>{right}</div>
    </div>
  );
};
