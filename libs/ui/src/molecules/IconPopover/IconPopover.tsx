import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import * as Popover from '@radix-ui/react-popover';
import { FC, ReactNode, useState } from 'react';
import { ColorPicker, Divider, NotebookIconButton } from '../../atoms';
import { Close } from '../../icons';
import { AvailableIcon, iconChoices } from '../../icons/icons';
import {
  baseSwatches,
  cssVar,
  grey500,
  grey600,
  p13Medium,
  setCssVar,
  swatchNames,
  AvailableColor,
} from '../../primitives';

const contentWrapper = css({
  marginTop: '6px',
  backgroundColor: cssVar('backgroundColor'),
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

const iconsWrapper = css({
  paddingTop: '12px',
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '6px',
});

type IconPopoverProps = {
  readonly initialIcon?: AvailableIcon;
  readonly initialColor?: AvailableColor;
  readonly trigger: ReactNode;
  readonly onChangeIcon?: (newIcon: AvailableIcon) => void;
  readonly onChangeColor?: (newColor: AvailableColor) => void;
};

export const IconPopover = ({
  initialIcon = 'Rocket',
  initialColor = 'Catskill',
  trigger,
  onChangeIcon = noop,
  onChangeColor = noop,
}: IconPopoverProps): ReturnType<FC> => {
  const [, setIcon] = useState(initialIcon);
  const [iconColor, setIconColor] = useState(baseSwatches[initialColor]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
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
          {swatchNames.map((key) => {
            const color = baseSwatches[key];
            return (
              <button
                key={key}
                aria-label={key}
                onClick={() => {
                  setIconColor(color);
                  onChangeColor(key);
                }}
              >
                <ColorPicker color={color} selected={iconColor === color} />
              </button>
            );
          })}
        </div>
        <div css={iconsWrapper}>
          {iconChoices.map((choice) => (
            <Popover.Close>
              <NotebookIconButton
                key={choice.name}
                ariaLabel={choice.name}
                color={iconColor}
                onClick={() => {
                  setIcon(choice.name);
                  onChangeIcon(choice.name);
                }}
              >
                {choice.icon}
              </NotebookIconButton>
            </Popover.Close>
          ))}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
};
