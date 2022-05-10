import { ToastType } from '@decipad/toast';
import { css } from '@emotion/react';
import { Success, Warning } from '../../icons';
import {
  brand100,
  brand700,
  cssVar,
  grey200,
  grey600,
  offBlack,
  p14Regular,
  red200,
  red700,
  shortAnimationDuration,
  toastTransitionDelay,
  transparency,
  yellow200,
  yellow700,
} from '../../primitives';

type ToastProps = {
  readonly appearance: ToastType;
};

const getAppearanceType = (appearance: ToastType) => {
  const type = {
    error: errorStyle,
    info: infoStyle,
    success: successStyle,
    warning: warningStyle,
  };

  return type[appearance];
};

const getIconType = (appearance: ToastType) => {
  const type = {
    error: (
      <span
        css={css({ '> svg > path': { stroke: red700.rgb, fill: red200.rgb } })}
      >
        <Warning />
      </span>
    ),
    info: (
      <span
        css={css({
          '> svg > path': { stroke: grey600.rgb, fill: grey200.rgb },
        })}
      >
        <Success />
      </span>
    ),
    success: (
      <span
        css={css({
          '> svg > path': { stroke: brand700.rgb, fill: brand100.rgb },
        })}
      >
        <Success />
      </span>
    ),
    warning: (
      <span
        css={css({
          '> svg > path': { stroke: yellow700.rgb, fill: yellow200.rgb },
        })}
      >
        <Warning />
      </span>
    ),
  };

  return type[appearance];
};

const baseStyles = css(p14Regular, {
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  alignItems: 'center',

  borderRadius: '8px',
  boxShadow: `0px 2px 24px -4px ${transparency(offBlack, 0.08).rgba}`,

  padding: '6px 12px',
  marginBottom: '8px',
  maxWidth: '300px',
});

const errorStyle = css(baseStyles, {
  backgroundColor: cssVar('dangerColor'),
  color: cssVar('backgroundColor'),
});

const infoStyle = css(baseStyles, {
  backgroundColor: cssVar('strongTextColor'),
  color: cssVar('backgroundColor'),
});

const successStyle = css(baseStyles, {
  backgroundColor: cssVar('successColor'),
  color: cssVar('strongTextColor'),
});

const warningStyle = css(baseStyles, {
  backgroundColor: cssVar('warningColor'),
  color: cssVar('backgroundColor'),
});

const animationStyles = css({});
const disappearStyles = css({
  maxWidth: 0,
  overflow: 'hidden',
  transition: `max-width ${shortAnimationDuration} ease-out`,
  transitionDelay: `${toastTransitionDelay}ms`,
});

const iconStyles = css({
  width: '16px',
  height: '16px',

  display: 'grid',
  marginRight: '6px',
});

export const Toast: React.FC<React.PropsWithChildren<ToastProps>> = ({
  appearance,
  children,
}) => {
  return (
    <div css={[getAppearanceType(appearance), animationStyles]}>
      <span css={iconStyles}>{getIconType(appearance)}</span>
      <span css={disappearStyles}>{children}</span>
    </div>
  );
};
