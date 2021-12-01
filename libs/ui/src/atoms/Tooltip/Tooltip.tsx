import { css } from '@emotion/react';
import { Arrow, Content, Root, Trigger } from '@radix-ui/react-hover-card';
import { FC } from 'react';
import {
  black,
  cssVar,
  darkTheme,
  p12Medium,
  p16Regular,
  setCssVar,
  white,
} from '../../primitives';

const arrowStyles = css({
  fill: black.rgb,
});

const contentWrapperStyles = css({
  background: cssVar('backgroundColor'),
  ...darkTheme,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  ...p16Regular,

  borderRadius: '6px',

  maxWidth: '300px',
  padding: '12px 16px',
});

const contentStyles = css(p12Medium, {
  color: white.rgb,

  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
  gap: '4px',
});

interface TooltipProps {
  readonly children?: React.ReactNode;
  readonly trigger?: React.ReactNode;
  readonly closeDelay?: number;
}

export const Tooltip = ({
  children,
  trigger,
  closeDelay = 300,
}: TooltipProps): ReturnType<FC> => {
  return (
    <Root openDelay={100} closeDelay={closeDelay}>
      <Trigger asChild>{trigger}</Trigger>
      <Content css={contentWrapperStyles}>
        <Arrow css={arrowStyles} width={18} height={9} offset={6} />
        <div css={contentStyles}>{children}</div>
      </Content>
    </Root>
  );
};
