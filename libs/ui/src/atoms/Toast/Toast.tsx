import { css } from '@emotion/react';
import { Success, Warning } from '../../icons';
import { black, transparency, white } from '../../primitives';

type Appearance = 'info' | 'error' | 'success' | 'warning';
type ToastProps = {
  readonly appearance: Appearance;
};

const getAppearanceType = (appearance: Appearance) => {
  const type = {
    error: warningStyle,
    info: infoStyle,
    success: warningStyle,
    warning: warningStyle,
  };

  return type[appearance] || type.info;
};

const getIconType = (appearance: Appearance) => {
  const type = {
    error: <Warning />,
    info: <Success />,
    success: <Success />,
    warning: <Warning />,
  };

  return type[appearance] || type.info;
};

const baseStyles = css({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  alignItems: 'center',

  borderRadius: '8px',
  boxShadow: `0px 4px 8px ${transparency(black, 0.08).rgba}`,

  padding: '6px 12px',
  marginBottom: '8px',
  maxWidth: '300px',
});

const infoStyle = css({
  backgroundColor: black.rgb,
  color: white.rgb,
  border: '1px solid black',

  ...baseStyles,
});

const warningStyle = css({
  backgroundColor: white.rgb,
  color: black.rgb,
  border: '1px solid black',

  ...baseStyles,
});

const iconStyles = css({
  width: '16px',
  height: '16px',

  display: 'grid',
  marginRight: '6px',
});

export const Toast: React.FC<ToastProps> = ({ appearance, children }) => {
  return (
    <div css={getAppearanceType(appearance)}>
      <span css={iconStyles}>{getIconType(appearance)}</span>
      {children}
    </div>
  );
};
