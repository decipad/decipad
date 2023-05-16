import { SerializedStyles, css } from '@emotion/react';
import { HTMLPropsAs } from '@udecode/plate';
import { malibu700, red500, red600 } from '../../primitives';
import { Anchor } from '../../utils';

type LinkColor = 'default' | 'danger';

const styles = css({
  cursor: 'pointer',
  display: 'inline',
});

const underlineStyles = css({
  textDecoration: 'underline',
});

const styleColors: Record<LinkColor, SerializedStyles> = {
  default: css({
    color: malibu700.rgb,
    ':hover,:visited:hover': {
      color: malibu700.rgb,
    },
    ':visited': { color: malibu700.rgb },
  }),
  danger: css({
    color: red500.rgb,
    ':hover,:visited:hover': {
      color: red600.rgb,
    },
    ':visited': { color: red500.rgb },
  }),
};

interface LinkProps extends HTMLPropsAs<'a'> {
  color?: LinkColor;
  noUnderline?: boolean;
}

export const Link = ({
  children,
  color = 'default',
  noUnderline,
  ...props
}: LinkProps): ReturnType<React.FC> => {
  const paint = styleColors[color];
  const underline = noUnderline ? undefined : underlineStyles;
  return (
    <Anchor css={css(styles, paint, underline)} {...(props as any)}>
      {children}
    </Anchor>
  );
};
