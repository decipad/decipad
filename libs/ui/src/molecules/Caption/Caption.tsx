import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Frame } from '../../icons';
import {
  cssVar,
  display,
  grey600,
  p16Regular,
  setCssVar,
} from '../../primitives';

interface CaptionProps {
  icon?: ReactNode;
  empty?: boolean;
  focused?: boolean;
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

const placeholderStyles = css(p16Regular, {
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },

  '::before': {
    ...display,
    ...p16Regular,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: 0.5,
  },
});

export const Caption = ({
  icon = <Frame />,
  empty = false,
  children,
}: CaptionProps): ReturnType<FC> => {
  return (
    <div css={nameWrapperStyles}>
      <span contentEditable={false} css={iconWrapperStyles}>
        {icon}
      </span>
      <div
        css={placeholderStyles}
        aria-placeholder={empty ? 'VariableName' : ''}
      >
        <span>
          <span>{children}</span>
        </span>
      </div>
    </div>
  );
};
