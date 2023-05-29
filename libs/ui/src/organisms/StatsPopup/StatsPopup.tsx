import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { black, cssVar, h1, h2, transparency } from '../../primitives';

const styles = css({
  position: 'fixed',
  zIndex: '9999',
  display: 'flex',
  right: '20px',
  bottom: '80px',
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

interface StatsPopupProps {
  computeRequestTimeMax?: number;
  computeRequestTimeMin?: number;
  computeRequestTimeAverage?: number;
  computeRequestTimeLast?: number;
}

export const StatsPopup: FC<StatsPopupProps> = ({
  computeRequestTimeMax,
  computeRequestTimeMin,
  computeRequestTimeAverage,
  computeRequestTimeLast,
}) => {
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
      <h2 css={h1}>Stats</h2>
      <h3 css={h2}>Computer request times (ms)</h3>
      <div css={statsStyles}>
        <table>
          <tbody>
            <tr>
              <th>max:</th>
              <td>{computeRequestTimeMax}</td>
            </tr>
            <tr>
              <th>min:</th>
              <td>{computeRequestTimeMin}</td>
            </tr>
            <tr>
              <th>avg:</th>
              <td>{computeRequestTimeAverage}</td>
            </tr>
            <tr>
              <th>last:</th>
              <td>{computeRequestTimeLast}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  ) : null;
};
