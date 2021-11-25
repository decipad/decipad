import { FC } from 'react';
import { css } from '@emotion/react';
import { Root, Trigger, Content, Arrow } from '@radix-ui/react-hover-card';
import { black, white, p12Medium } from '../../primitives';

const arrowStyles = css({
  fill: black.rgb,
});

const contentWrapperStyles = css({
  background: black.rgb,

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

interface HoverTooltipProps {
  readonly children?: React.ReactNode;
  readonly trigger?: React.ReactNode;
}

export const HoverTooltip = ({
  children,
  trigger,
}: HoverTooltipProps): ReturnType<FC> => {
  return (
    <Root openDelay={100} closeDelay={300}>
      <Trigger asChild>{trigger}</Trigger>
      <Content css={contentWrapperStyles}>
        <Arrow css={arrowStyles} width={18} height={9} offset={6} />
        <div css={contentStyles}>{children}</div>
      </Content>
    </Root>
  );
};
