import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { cssVar, smallScreenQuery } from '../../primitives';

const styles = css({
  display: 'grid',
  gridTemplateColumns: '430px 1fr',

  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '32px',

  height: '552px',
  width: '100%',
  maxWidth: '1020px',

  overflow: 'hidden',

  // background: `linear-gradient(5.43deg, ${cssVar('backgroundColor')} 31.4%, ${
  //   transparency(white, 0).rgba
  // } 107.35%)`,

  [smallScreenQuery]: {
    gridTemplateColumns: '1fr',
  },
});

const leftSideStyles = css({
  padding: '82px 64px',
});
const rightSideStyles = css({
  background: cssVar('highlightColor'),

  [smallScreenQuery]: {
    display: 'none',
  },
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
