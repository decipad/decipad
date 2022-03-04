import { css, CSSObject } from '@emotion/react';
import { blockAlignment } from '../../styles';

interface BoxProps {
  readonly blockKind: keyof typeof blockAlignment;
  readonly isLayoutChild?: boolean;
}

export const Block: React.FC<BoxProps> = ({
  blockKind,
  children,
  isLayoutChild,
}) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { typography = {}, ...csses } = isLayoutChild
    ? {}
    : blockAlignment[blockKind];
  return <div css={css(csses as CSSObject)}>{children}</div>;
};
