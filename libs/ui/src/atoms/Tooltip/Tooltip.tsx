<<<<<<< HEAD
import { css } from '@emotion/react';
import { Arrow, Content, Root, Trigger } from '@radix-ui/react-hover-card';
import { FC } from 'react';
=======
import { FC } from 'react';
import { css } from '@emotion/react';
import { Root, Trigger, Content, Arrow } from '@radix-ui/react-hover-card';
>>>>>>> origin
import {
  black,
  cssVar,
  darkTheme,
  p12Medium,
<<<<<<< HEAD
  p16Regular,
=======
>>>>>>> origin
  setCssVar,
  white,
} from '../../primitives';

<<<<<<< HEAD
const arrowStyles = css({
  fill: black.rgb,
});

const contentWrapperStyles = css({
  background: cssVar('backgroundColor'),
=======
const contentWrapperStyles = css({
  background: black.rgb,

  outline: `1px solid ${white.rgb}`,
  borderRadius: '6px',

  maxWidth: '300px',
  padding: '12px 16px',
});

const contentStyles = css(p12Medium, {
>>>>>>> origin
  ...darkTheme,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),

<<<<<<< HEAD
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
=======
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
  gap: '4px',
});

const arrowStyles = css({
  fill: cssVar('strongTextColor'),
>>>>>>> origin
});

interface TooltipProps {
  readonly children?: React.ReactNode;
  readonly trigger?: React.ReactNode;
<<<<<<< HEAD
  readonly closeDelay?: number;
=======
>>>>>>> origin
}

export const Tooltip = ({
  children,
  trigger,
<<<<<<< HEAD
  closeDelay = 300,
}: TooltipProps): ReturnType<FC> => {
  return (
    <Root openDelay={100} closeDelay={closeDelay}>
=======
}: TooltipProps): ReturnType<FC> => {
  return (
    <Root openDelay={100} closeDelay={300}>
>>>>>>> origin
      <Trigger asChild>{trigger}</Trigger>
      <Content css={contentWrapperStyles}>
        <Arrow css={arrowStyles} width={18} height={9} offset={6} />
        <div css={contentStyles}>{children}</div>
      </Content>
    </Root>
  );
};
