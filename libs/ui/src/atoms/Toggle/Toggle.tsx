import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { white } from '../../primitives';
import { noop } from '../../utils';

const toggleStyles = css({
  backgroundColor: '#ECF0F6',
  width: '34px',
  height: '18px',
  borderRadius: '9999px',
  display: 'flex',
  alignItems: 'center',
  padding: '2px',
  transition: 'background-color 0.2s ease-in-out',
  position: 'relative',
});

const activeToggleStyles = css({
  backgroundColor: '#4D5664',
});

const toggleSwitchStyles = css({
  backgroundColor: white.rgb,
  width: '14px',
  height: '14px',
  borderRadius: '9999px',
  position: 'absolute',
  left: '2px',
  transition: 'left 0.2s ease-out',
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
