import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, ReactNode } from 'react';
import {
  baseSwatches,
  cssVar,
  display,
  Opacity,
  p16Regular,
  setCssVar,
} from '../../primitives';
import { iconChoices } from '../IconPopover/iconChoices';
import { IconPopover } from '../IconPopover/IconPopover';

interface CaptionProps
  extends Pick<
    ComponentProps<typeof IconPopover>,
    'iconColor' | 'setIcon' | 'setIconColor' | 'icon'
  > {
  empty?: boolean;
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
    height: '18px',
    width: '18px',
  }
);

const placeholderOpacity: Opacity = 0.4;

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
    opacity: placeholderOpacity,
  },
});

export const Caption = ({
  empty = false,
  children,
  iconColor = baseSwatches.Catskill,
  setIconColor = noop,
  setIcon = noop,
  icon = 'Refresh',
}: CaptionProps): ReturnType<FC> => {
  return (
    <div css={nameWrapperStyles}>
      <IconPopover
        iconColor={iconColor}
        setIcon={setIcon}
        icon={icon}
        setIconColor={setIconColor}
        trigger={
          <button>
            <span contentEditable={false} css={iconWrapperStyles}>
              {iconChoices.find(({ name }) => name === icon)?.icon}
            </span>
          </button>
        }
      />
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
