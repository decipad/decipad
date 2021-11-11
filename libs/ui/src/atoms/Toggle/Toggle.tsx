import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { cssVar, shortAnimationDuration } from '../../primitives';
import { noop } from '../../utils';

const toggleStyles = css({
  backgroundColor: cssVar('strongHighlightColor'),
  width: '34px',
  height: '18px',
  borderRadius: '100vmax',
  display: 'flex',
  alignItems: 'center',
  padding: '2px',
  transition: `background-color ${shortAnimationDuration} ease-in-out`,
  position: 'relative',
});

const activeToggleStyles = css({
  backgroundColor: cssVar('normalTextColor'),
});

const toggleSwitchStyles = css({
  backgroundColor: cssVar('backgroundColor'),
  width: '14px',
  height: '14px',
  borderRadius: '100vmax',
  position: 'absolute',
  left: '2px',
  transition: `left ${shortAnimationDuration} ease-out`,
});

const activeSwitchStyles = css({
  left: 'calc(100% - 16px)',
});

export interface ToggleProps {
  onClick?: () => void;
}

export const Toggle = ({ onClick = noop }: ToggleProps): ReturnType<FC> => {
  const [active, setActive] = useState(false);

  return (
    <button
      css={[toggleStyles, active && activeToggleStyles]}
      onClick={(e) => {
        e.preventDefault();
        setActive((prev) => !prev);
        onClick();
      }}
    >
      <span
        role="checkbox"
        aria-checked={active}
        css={[toggleSwitchStyles, active && activeSwitchStyles]}
      />
    </button>
  );
};
