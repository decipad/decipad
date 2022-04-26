import { css } from '@emotion/react';
import { FC } from 'react';
import { PlainIconKey } from '../../icons';
import * as icons from '../../icons';
import { IconPopover } from '../../molecules';
import {
  AvailableColor,
  baseSwatches,
  cssVar,
  p14Regular,
  setCssVar,
  shortAnimationDuration,
} from '../../primitives';
import { editorLayout } from '../../styles';

const iconWrapperStyles = css({
  height: '32px',
  width: `${editorLayout.slimBlockWidth}px`,

  display: 'grid',
  borderRadius: '6px',
  transition: `background-color ${shortAnimationDuration} ease-out`,
});

const iconStyles = css(p14Regular, {
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  height: '24px',
  width: '24px',
});

type EditorIconProps = {
  readonly icon: PlainIconKey;
  readonly color: AvailableColor;
  readonly onChangeIcon?: (newIcon: PlainIconKey) => void;
  readonly onChangeColor?: (newColor: AvailableColor) => void;
};

export const EditorIcon = (props: EditorIconProps): ReturnType<FC> => {
  const Icon = icons[props.icon];
  return (
    <div css={iconWrapperStyles}>
      <IconPopover
        {...props}
        trigger={
          <div
            css={[
              iconStyles,
              { backgroundColor: baseSwatches[props.color].rgb },
            ]}
          >
            <Icon />
          </div>
        }
      />
    </div>
  );
};
