import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { useState } from 'react';
import { black, cssVar, h2, transparency } from '../../primitives';

const styles = css({
  position: 'absolute',
  zIndex: '9999',
  display: 'flex',
  flexDirection: 'column',

  borderRadius: '0 16px 16px',
  padding: '24px 40px',
  boxShadow: `2px 2px 16px 0px ${transparency(black, 0.06).rgba}`,

  background: cssVar('backgroundColor'),
});

const statsStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',

  margin: '16px 0 24px 0',
});

export const StatsPopup = () => {
  const [show, setShow] = useState<boolean>(false);
  useWindowListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key?.toLowerCase() === 's'
      ) {
        setShow((prevShow) => !prevShow);
      }
    },
    true
  );

  return show ? (
    <div css={styles}>
      <h2 css={h2}>Stats</h2>
      <div css={statsStyles}></div>
    </div>
  ) : null;
};
