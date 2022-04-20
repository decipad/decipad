import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import * as Popover from '@radix-ui/react-popover';
import { FC, ReactNode } from 'react';
import { ColorPicker, Divider, NotebookIconButton } from '../../atoms';
import { Close } from '../../icons';
import {
  baseSwatches,
  cssVar,
  grey500,
  grey600,
  OpaqueColor,
  p13Medium,
  setCssVar,
  swatchNames,
  white,
} from '../../primitives';
import { iconChoices } from './iconChoices';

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

const iconsWrapper = css({
  paddingTop: '12px',
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '6px',
});

interface IconPopoverProps {
  readonly iconColor: OpaqueColor;
  readonly setIcon?: (value: string) => void;
  readonly setIconColor?: (value: OpaqueColor) => void;
  readonly trigger: ReactNode;
  //
  // icon is to be used when you select a icon and want
  // to highlight it. its needed in many other places
  // and this way the way we "store" it is always consistent
  // and the types are merged using this optional type
  //
  readonly icon?: string;
}

export const IconPopover = ({
  iconColor,
  setIcon = noop,
  setIconColor = noop,
  trigger,
}: IconPopoverProps): ReturnType<FC> => {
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
              <button key={key} onClick={() => setIconColor(color)}>
                <ColorPicker color={color} selected={iconColor === color} />
              </button>
            );
          })}
        </div>
        <div css={iconsWrapper}>
          {iconChoices.map((choice) => (
            <NotebookIconButton
              key={choice.name}
              onClick={() => setIcon(choice.name)}
            >
              {choice.icon}
            </NotebookIconButton>
          ))}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
};
