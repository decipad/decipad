import { css, keyframes } from '@emotion/react';
import { Arrow, Content, Root, Trigger } from '@radix-ui/react-hover-card';
import { FC } from 'react';
import {
  black,
  cssVar,
  darkTheme,
  p12Medium,
  setCssVar,
  shortAnimationDuration,
  white,
} from '../../primitives';

const fadeIn = keyframes({
  '0%': { opacity: 0 },
  '100%': { opacity: 1 },
});

const contentWrapperStyles = css({
  background: black.rgb,

  outline: `1px solid ${white.rgb}`,
  borderRadius: '6px',

  maxWidth: '300px',
  padding: '12px 16px',
  transformOrigin: 'var(--radix-hover-card-content-transform-origin)',
  animation: `${fadeIn} ${shortAnimationDuration} ease-out`,
});

const smallVariantStyles = css({
  padding: '8px 12px',
});

const contentStyles = css(p12Medium, {
  ...darkTheme,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),

  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
  gap: '4px',
});

const arrowStyles = css({
  fill: cssVar('strongTextColor'),
});

interface TooltipProps {
  readonly children?: React.ReactNode;
  readonly trigger?: React.ReactNode;
  readonly open?: boolean;
  readonly variant?: 'normal' | 'small';
}

export const Tooltip = ({
  children,
  trigger,
  open,
  variant,
}: TooltipProps): ReturnType<FC> => {
  return (
    <Root openDelay={100} closeDelay={100} open={open}>
      <Trigger asChild>{trigger}</Trigger>
      <Content
        css={[contentWrapperStyles, variant === 'small' && smallVariantStyles]}
      >
        <Arrow css={arrowStyles} width={18} height={9} offset={6} />
        <div css={contentStyles}>{children}</div>
      </Content>
    </Root>
  );
};
