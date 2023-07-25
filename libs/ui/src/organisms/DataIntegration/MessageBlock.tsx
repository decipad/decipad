/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, p12Bold, p12Regular, setCssVar } from '../../primitives';

interface MessageBlockProps {
  type: 'success' | 'warning' | 'error' | 'annotationWarning';
  icon: ReactNode;
  title?: string;
  message?: string;
  overrideTextColor?: boolean;
  extraButtonText?: string;
  extraButtonClick?: () => void;
}

const extraButtonStyles = css({
  ...p12Regular,
  position: 'absolute',
  right: '20px',
  textDecoration: 'underline',
});

export const MessageBlock: FC<MessageBlockProps> = ({
  type,
  icon,
  title = '',
  message = '',
  overrideTextColor = false,
  extraButtonText,
  extraButtonClick,
}) => {
  return (
    <div css={wrapperStyles(type)}>
      <div css={iconStyles}>{icon}</div>
      <span>
        <span css={overrideTextColor ? titleStyles : p12Bold}>{title} </span>
        <span css={overrideTextColor ? messageStyles : p12Regular}>
          {message}
        </span>
        {extraButtonClick && extraButtonText && (
          <button css={extraButtonStyles} onClick={extraButtonClick}>
            {extraButtonText}
          </button>
        )}
      </span>
    </div>
  );
};

const titleStyles = css({
  ...p12Bold,
  ...setCssVar('currentTextColor', cssVar('textHeavy')),
});

const messageStyles = css({
  ...p12Regular,
  ...setCssVar('currentTextColor', cssVar('textHeavy')),
});

const getMessageBlockType = (type: string) => {
  switch (type) {
    case 'error':
      return {
        backgroundColor: cssVar('errorBlockError'),
        color: cssVar('textDefault'),
      };
    case 'warning':
      return {
        backgroundColor: cssVar('errorBlockWarning'),
        color: cssVar('textDefault'),
      };
    case 'annotationWarning':
      return {
        backgroundColor: cssVar('errorBlockAnnotationWarning'),
        color: cssVar('textDefault'),
      };
    default:
      return {
        backgroundColor: cssVar('stateOkBackground'),
        color: cssVar('textDefault'),
      };
  }
};

const wrapperStyles = (type: MessageBlockProps['type']) =>
  css({
    ...getMessageBlockType(type),
    borderRadius: '6px',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '16px 20px 16px 10px',
    position: 'relative',
  });

const iconStyles = css({
  width: '24px',
  height: '24px',

  flexShrink: 0,
});
