import { css } from '@emotion/react';
import { HTMLAttributes, ReactNode } from 'react';
import { malibu700, p16Regular } from '../../primitives';
import { Anchor } from '../../utils';

const styles = css(p16Regular, {
  display: 'inline',
  color: malibu700.rgb,
  textDecoration: 'underline',

  ':hover,:visited:hover': {
    color: malibu700.rgb,
  },
  ':visited': { color: malibu700.rgb },
});

interface LinkProps extends HTMLAttributes<HTMLAnchorElement> {
  readonly children: ReactNode;
  readonly href: string;
}

export const Link = ({
  children,
  ...props
}: LinkProps): ReturnType<React.FC> => {
  return (
    <Anchor css={styles} {...props}>
      {children}
    </Anchor>
  );
};
