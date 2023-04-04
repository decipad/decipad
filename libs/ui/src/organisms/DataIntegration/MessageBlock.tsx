import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import {
  brand300,
  p12Bold,
  p12Regular,
  red50,
  yellow100,
} from '../../primitives';

interface MessageBlockProps {
  type: 'success' | 'warning' | 'error';
  icon: ReactNode;
  title?: string;
  message?: string;
}

export const MessageBlock: FC<MessageBlockProps> = ({
  type,
  icon,
  title = '',
  message = '',
}) => {
  return (
    <div css={wrapperStyles(type)}>
      <div css={iconStyles}>{icon}</div>
      <span>
        <span css={p12Bold}>{title} </span>
        <span css={p12Regular}>{message}</span>
      </span>
    </div>
  );
};

const wrapperStyles = (type: MessageBlockProps['type']) =>
  css({
    borderRadius: '6px',
    width: '100%',
    backgroundColor:
      type === 'error'
        ? red50.rgb
        : type === 'warning'
        ? yellow100.rgb
        : brand300.rgb,

    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '16px 20px 16px 10px',
  });

const iconStyles = css({
  width: '16px',
  height: '16px',

  flexShrink: 0,
});
