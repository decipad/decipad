import { css } from '@emotion/react';
import { FC } from 'react';
import { noop } from '@decipad/utils';
import { cssVar, shortAnimationDuration } from '../../primitives';

const toggleStyles = css({
  backgroundColor: cssVar('strongHighlightColor'),
  width: '46px',
  height: '24px',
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
  width: '18px',
  height: '18px',
  borderRadius: '100vmax',
  position: 'absolute',
  left: '2px',
  transition: `left ${shortAnimationDuration} ease-out`,
});

const activeSwitchStyles = css({
  left: 'calc(100% - 20px)',
});

export interface ToggleProps {
  active?: boolean;
  onChange?: (newActive: boolean) => void;
  ariaRoleDescription?: string;
}

export const Toggle = ({
  active,
  onChange = noop,
  ariaRoleDescription,
}: ToggleProps): ReturnType<FC> => {
  return (
    <button
      aria-roledescription={ariaRoleDescription}
      css={[toggleStyles, active && activeToggleStyles]}
      onClick={() => {
        onChange(!active);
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
