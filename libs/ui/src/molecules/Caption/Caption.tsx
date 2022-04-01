import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, setCssVar } from '../../primitives';

interface CaptionProps {
  readOnly?: boolean;
  icon?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
}

const nameWrapperStyles = css({
  alignItems: 'center',
  display: 'flex',
  gap: '4px',
});

const iconWrapperStyles = css(
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
    display: 'grid',
    height: '20px',
    width: '20px',
  }
);

export const Caption = ({
  readOnly = false,
  icon,
  right,
  children,
}: CaptionProps): ReturnType<FC> => {
  return (
    <div css={nameWrapperStyles}>
      <span contentEditable={false} css={iconWrapperStyles}>
        {icon}
      </span>
      {children}
      {!readOnly && right && (
        <span contentEditable={false} css={iconWrapperStyles}>
          {right}
        </span>
      )}
    </div>
  );
};
