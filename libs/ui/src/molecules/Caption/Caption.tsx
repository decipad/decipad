import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Frame } from '../../icons';
import { cssVar, grey600, setCssVar } from '../../primitives';

interface CaptionProps {
  icon?: ReactNode;
  children: ReactNode;
}

const nameWrapperStyles = css({
  color: grey600.rgb,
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
  icon = <Frame />,
  children,
}: CaptionProps): ReturnType<FC> => {
  return (
    <div css={nameWrapperStyles}>
      <span contentEditable={false} css={iconWrapperStyles}>
        {icon}
      </span>
      {children}
    </div>
  );
};
