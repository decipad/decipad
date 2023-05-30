import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { ComputerStat } from '@decipad/computer';
import { black, cssVar, h1, h2, transparency } from '../../primitives';
import { StatsGraph } from './StatsGraph';

const styles = css({
  position: 'fixed',
  zIndex: '9999',
  display: 'flex',
  right: 0,
  bottom: 0,
  flexDirection: 'column',
  width: '800px',

  borderRadius: ' 16px 0 0 16px',
  padding: '24px',
  boxShadow: `0 0 16px 0 ${transparency(black, 0.06).rgba}`,

  background: cssVar('backgroundColor'),
});

const statsStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',

  margin: '16px 0 24px 0',
});

interface StatsPopupProps {
  computerStatSamples: ComputerStat[];
  computeRequestTimeMax?: number;
  computeRequestTimeMin?: number;
  computeRequestTimeAverage?: number;
  computeRequestTimeLast?: number;
}

export const StatsPopup: FC<StatsPopupProps> = ({
  computerStatSamples,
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
      <h3 css={h2}>Computer requests</h3>
      <StatsGraph stats={computerStatSamples} />
      <div css={statsStyles}>
        <table>
          <tbody>
            <tr>
              <th>max:</th>
              <td>{computeRequestTimeMax}</td>
              <th>min:</th>
              <td>{computeRequestTimeMin}</td>
              <th>avg:</th>
              <td>{computeRequestTimeAverage}</td>
              <th>last:</th>
              <td>{computeRequestTimeLast}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  ) : null;
};
