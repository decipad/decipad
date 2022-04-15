import { css } from '@emotion/react';
import * as Popover from '@radix-ui/react-popover';
import { FC, ReactNode, useState } from 'react';
import { ColorPicker, Divider } from '../../atoms';
import { Close } from '../../icons';
import {
  black,
  colorSwatches,
  cssVar,
  grey200,
  grey500,
  grey600,
  p13Medium,
  setCssVar,
  shortAnimationDuration,
  swatchBorderColor,
  white,
} from '../../primitives';
import { iconChoices } from './iconChoices';

const wrapperStyles = css({
  maxWidth: '580px',
  margin: '0 auto',
});

const iconWrapper = css({
  width: '32px',
  height: '32px',
  display: 'grid',
  placeItems: 'center',
  borderRadius: '6px',
  transition: `background-color ${shortAnimationDuration} ease-out`,
});

const iconSize = css({
  ...setCssVar('currentTextColor', black.rgb),
  height: '24px',
  width: '24px',
});

const contentWrapper = css({
  marginTop: '6px',
  backgroundColor: white.rgb,
  padding: '12px',
  borderRadius: '8px',
  maxWidth: '272px',
  boxShadow: `0px 1px 2px ${cssVar('highlightColor')}, 0px 2px 12px ${cssVar(
    'highlightColor'
  )}`,
});

const contentHeaderWrapper = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const contentHeaderText = css(p13Medium, {
  ...setCssVar('currentTextColor', grey500.rgb),
});

const closeIconWrapper = css({
  ...setCssVar('currentTextColor', grey600.rgb),
  width: '16px',
  height: '16px',
});

type IconButtonProps = {
  readonly onClick: () => void;
  readonly children: ReactNode;
};

const IconButton: FC<IconButtonProps> = ({ children, onClick }) => {
  return (
    <button
      css={{
        ...setCssVar('currentTextColor', black.rgb),
        width: '24px',
        height: '24px',
        borderRadius: '4px',
        backgroundColor: grey200.rgb,
        display: 'grid',
        placeItems: 'center',
      }}
      onClick={onClick}
    >
      <div css={{ width: '22px', height: '22px' }}>{children}</div>
    </button>
  );
};

const swatches = colorSwatches();
const borderColor = swatchBorderColor;

export const EditorIconPopover = (): ReturnType<FC> => {
  const [icon, setIcon] = useState('Rocket');
  const [iconColor, setIconColor] = useState(swatches[0]);

  return (
    <div css={wrapperStyles}>
      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            css={[
              iconWrapper,
              { backgroundColor: iconColor.base, border: borderColor },
            ]}
          >
            <div css={iconSize}>
              {iconChoices.find(({ name }) => name === icon)?.icon}
            </div>
          </button>
        </Popover.Trigger>
        <Popover.Content css={contentWrapper}>
          <div css={contentHeaderWrapper}>
            <h2 css={contentHeaderText}>Pick a style</h2>
            <Popover.Close css={closeIconWrapper}>
              <Close />
            </Popover.Close>
          </div>
          <div css={{ padding: '12px 0' }}>
            <Divider />
          </div>
          <div
            css={{
              display: 'flex',
              gap: '8px',
            }}
          >
            {swatches.map((color) => (
              <button key={color.name} onClick={() => setIconColor(color)}>
                <ColorPicker color={color.base} border={borderColor} />
              </button>
            ))}
          </div>
          <div
            css={{
              paddingTop: '12px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '6px',
            }}
          >
            {iconChoices.map((choice) => (
              <IconButton
                key={choice.name}
                onClick={() => setIcon(choice.name)}
              >
                {choice.icon}
              </IconButton>
            ))}
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  );
};
