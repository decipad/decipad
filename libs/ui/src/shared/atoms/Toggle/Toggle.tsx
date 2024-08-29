/* eslint-disable decipad/css-prop-named-variable */
/* eslint-disable jsx-a11y/role-supports-aria-props */
import { css } from '@emotion/react';
import { FC, useCallback, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Check, Locked } from '../../../icons';
import {
  componentCssVars,
  cssVar,
  shortAnimationDuration,
} from '../../../primitives';

const CheckSVGString = encodeURIComponent(
  renderToStaticMarkup(<Check color={cssVar('iconColorMain')} />)
);
const LockSVGString = encodeURIComponent(
  renderToStaticMarkup(<Locked color={cssVar('iconColorMain')} />)
);

const LockSVGStringDataURI = `url("data:image/svg+xml,${LockSVGString}")`;
const CheckSVGStringDataURI = `url("data:image/svg+xml,${CheckSVGString}")`;

const makeCheckbox = css({
  backgroundColor: cssVar('backgroundSubdued'),
  border: `1px solid ${cssVar('borderDefault')}`,
  width: '16px',
  height: '16px',
  display: 'flex',
  borderRadius: '4px',
  alignItems: 'center',
  position: 'relative',
  backgroundRepeat: 'no-repeat',
  '&[aria-checked="true"]': {
    backgroundColor: cssVar('iconColorHeavy'),
    borderColor: cssVar('iconColorHeavy'),
  },
  '&[aria-disabled="true"]': {
    backgroundColor: cssVar('backgroundDefault'),
    borderColor: cssVar('borderDefault'),
  },
  span: {
    width: '14px',
    height: '14px',
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    backgroundRepeat: 'no-repeat',
    '&[aria-checked="true"]': {
      background: CheckSVGStringDataURI,
    },
    '&[data-locked="true"]': {
      background: LockSVGStringDataURI,
    },
  },
});

const makeToggle = (pending: boolean) =>
  css({
    backgroundColor: pending
      ? 'grey'
      : componentCssVars('ToggleOffBackgroundColor'),
    borderRadius: '100vmax',
    display: 'flex',
    alignItems: 'center',
    padding: '2px',
    transition: `background-color ${shortAnimationDuration} ease-in-out`,
    position: 'relative',
    '&[aria-checked="true"]': {
      backgroundColor: pending
        ? 'grey'
        : componentCssVars('ToggleOnBackgroundColor'),
    },
    '&[aria-disabled="true"]': {
      backgroundColor: cssVar('backgroundMain'),
    },
    '&[data-locked="true"]': {
      backgroundColor: cssVar('iconColorDefault'),
    },
    span: {
      borderRadius: '100vmax',
      position: 'absolute',
      left: '2px',
      transition: `left ${shortAnimationDuration} ease-out`,
      backgroundColor: cssVar('backgroundMain'),
      '&[aria-checked="true"]': {
        backgroundColor: cssVar('backgroundMain'),
        left: `calc(100% - 20px)`,
      },
      '&[data-locked="true"]': {
        background: LockSVGStringDataURI,
        backgroundColor: cssVar('backgroundMain'),
        backgroundSize: '12px 12px',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        color: cssVar('iconColorDefault'),
      },
      '&[aria-checked="true"][data-locked="true"]': {
        left: `calc(100% - 16px)`,
      },
      '&[aria-checked="false"][data-locked="true"]': {
        left: '2px',
      },
    },
  });

const makeNormalToggle = (pending: boolean) =>
  css(makeToggle(pending), {
    width: '46px',
    height: '24px',
    span: {
      width: '18px',
      height: '18px',
      '&[aria-checked="true"]': {
        left: `calc(100% - 20px)`,
      },
      '&[data-locked="true"]': {
        left: 'calc(50% - 9px)',
      },
    },
  });

const makeSmallToggle = (pending: boolean) =>
  css(makeToggle(pending), {
    width: '34px',
    height: '18px',
    span: {
      width: '14px',
      height: '14px',
      '&[aria-checked="true"]': {
        left: `calc(100% - 16px)`,
      },
      '&[data-locked="true"]': {
        left: 'calc(50% - 7px)',
      },
    },
  });

export interface ToggleProps {
  active?: boolean;
  onChange?: (newActive: boolean) => void;
  ariaRoleDescription?: string;
  disabled?: boolean;
  variant?: 'checkbox' | 'toggle' | 'small-toggle';
  locked?: boolean;
  testId?: string;
}

interface ChangingProps {
  readonly handleClick: () => Promise<void>;
}

type TogglePropsWithChanging = Omit<ToggleProps, 'onChange'> &
  ChangingProps & { pending: boolean };

const CheckboxToggle: FC<Omit<TogglePropsWithChanging, 'variant'>> = ({
  ariaRoleDescription,
  active,
  handleClick,
  disabled = false,
  locked = false,
}) => {
  return (
    <button
      aria-roledescription={ariaRoleDescription}
      css={makeCheckbox}
      onClick={handleClick}
      disabled={disabled || locked}
      aria-checked={active}
      data-locked={locked}
      data-testid="toggle-cell-editor"
    >
      <span role="checkbox" aria-checked={active} data-locked={locked} />
    </button>
  );
};

const NormalToggle: FC<TogglePropsWithChanging> = ({
  ariaRoleDescription,
  active,
  handleClick,
  disabled = false,
  locked = false,
  pending,
}) => {
  return (
    <button
      aria-roledescription={ariaRoleDescription}
      css={makeNormalToggle(pending)}
      onClick={handleClick}
      disabled={disabled || locked}
      aria-checked={active}
      data-locked={locked}
      data-testid="toggle-cell-editor"
    >
      <span role="checkbox" aria-checked={active} data-locked={locked} />
    </button>
  );
};

const SmallToggle: FC<TogglePropsWithChanging> = ({
  ariaRoleDescription,
  active,
  handleClick,
  disabled = false,
  locked = false,
  pending,
}) => {
  return (
    <button
      aria-roledescription={ariaRoleDescription}
      css={makeSmallToggle(pending)}
      onClick={handleClick}
      disabled={disabled || locked}
      aria-checked={active}
      data-locked={locked}
      data-testid="toggle-cell-editor"
    >
      <span role="checkbox" aria-checked={active} data-locked={locked} />
    </button>
  );
};

/**
 * Multipurpose component.
 *
 * props `variant` can be used to return different styles
 * of checkbox with differing styles.
 *
 */
export const Toggle: FC<ToggleProps> = (props: ToggleProps) => {
  const variant: NonNullable<ToggleProps['variant']> =
    props.variant ?? 'toggle';

  const { locked, active, onChange } = props;

  const [pending, setPending] = useState(false);

  const handleClick = useCallback(async () => {
    if (!locked && typeof onChange === 'function') {
      const nextActive = !active;
      setPending(true);
      try {
        await onChange(nextActive);
      } finally {
        setPending(false);
      }
    }
  }, [locked, active, onChange]);

  if (variant === 'toggle') {
    return (
      <NormalToggle {...props} pending={pending} handleClick={handleClick} />
    );
  }

  if (variant === 'small-toggle') {
    return (
      <SmallToggle {...props} pending={pending} handleClick={handleClick} />
    );
  }

  if (variant === 'checkbox') {
    return (
      <CheckboxToggle {...props} pending={pending} handleClick={handleClick} />
    );
  }

  throw new Error('Impossible branch');
};
