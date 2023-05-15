import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import * as icons from '../../icons';
import { IconPopover } from '../../molecules';
import {
  black,
  mobileQuery,
  p14Regular,
  setCssVar,
  shortAnimationDuration,
  smallDesktopLandscapeQuery,
} from '../../primitives';
import { AvailableSwatchColor, swatchesThemed, UserIconKey } from '../../utils';
import { slimBlockWidth } from '../../styles/editor-layout';
import { isFlagEnabled } from '@decipad/feature-flags';

const isDynamicSidebarEnabled: boolean = isFlagEnabled('DYNAMIC_SIDEBAR');

const blockStyles = css({
  position: 'absolute',
  width: '100%',
  paddingTop: '90px',
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  zIndex: 2,
  [mobileQuery]: {
    padding: '0 24px',
  },
});

const iconWrapperStyles = css({
  width: '32px',
  height: '32px',
  display: 'grid',
  placeItems: 'center',
  borderRadius: '8px',
  transition: `background-color ${shortAnimationDuration} ease-out`,
});

const iconStyles = css(p14Regular, {
  ...setCssVar('currentTextColor', black.rgb),
  width: '24px',
  height: '24px',
  mixBlendMode: 'luminosity',
  opacity: '90%',
});

const iconBlockStyle = css({
  width: slimBlockWidth,
  margin: '0 auto',
});

const spacer = css({
  display: isDynamicSidebarEnabled ? 'block' : 'none',
  width: '400px',

  [smallDesktopLandscapeQuery]: {
    display: 'none',
  },
});

type EditorIconProps = {
  readonly icon: UserIconKey;
  readonly color: AvailableSwatchColor;
  readonly onChangeIcon?: (newIcon: UserIconKey) => void;
  readonly onChangeColor?: (newColor: AvailableSwatchColor) => void;
  readonly readOnly?: boolean;
};

export const EditorIcon = ({
  readOnly = false,
  icon,
  ...props
}: EditorIconProps): ReturnType<FC> => {
  const Icon = icons[icon];
  const [darkTheme] = useThemeFromStore();
  const baseSwatches = swatchesThemed(darkTheme);

  const iconElement = (
    <button
      data-testid="notebook-icon"
      css={[
        iconWrapperStyles,
        {
          backgroundColor: baseSwatches[props.color].rgb,
          cursor: readOnly ? 'default' : 'pointer',
        },
      ]}
    >
      <div css={iconStyles}>
        <Icon />
      </div>
    </button>
  );
  if (readOnly) {
    return (
      <div css={blockStyles}>
        <div css={iconBlockStyle}>{iconElement}</div>
      </div>
    );
  }
  return (
    <div css={blockStyles}>
      <div css={iconBlockStyle}>
        <IconPopover {...props} trigger={iconElement} />
      </div>
      <div css={spacer}></div>
    </div>
  );
};
