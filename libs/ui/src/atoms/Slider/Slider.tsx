import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, InputHTMLAttributes } from 'react';
import * as SliderUI from '@radix-ui/react-slider';
import {
  offBlack,
  cssVar,
  grey700,
  transparency,
  brand400,
} from '../../primitives';
import { AvailableSwatchColor, baseSwatches } from '../../utils';

const thumbBorderWidth = 1;
const thumbSize = 20;
const trackHeight = 4;

// const previousTrackStyles = {
//   borderRadius: '8px',

//   width: '100%',
//   height: `${trackHeight}px`,

//   background: cssVar('highlightColor'),

//   cursor: 'pointer',
// };

// const progressStyles = {
//   color: cssVar('strongerHighlightColor'),
//   background: cssVar('strongerHighlightColor'),
// };

// const styles = css({
//   padding: `calc(${thumbSize}px / 2 - ${trackHeight}px / 2) 0`,
//   width: '100%', // Specific width is required for Firefox.

//   background: 'transparent', // Otherwise white in Chrome.

//   WebkitAppearance: 'progress-bar-value', // Remove the vendor slider styles so that it can be customized.
//   '::-webkit-slider-thumb': {
//     ...thumbStyles,
//     marginTop: `calc(-${thumbSize}px / 2 + ${thumbBorderWidth}px * 2)`, // Need to center the thumb in Chrome.
//     WebkitAppearance: 'none', // Remove the vendor slider styles.
//   },
//   '::-webkit-slider-runnable-track': previousTrackStyles,
//   // // '::-webkit-': progressStyles,

//   '::-moz-range-thumb': thumbStyles,
//   '::-moz-range-track': previousTrackStyles,
//   '::-moz-range-progress': progressStyles,

//   ':focus': {
//     outline: 'none', // Removes the blue border. You should probably do some kind of focus styling for accessibility reasons though.
//   },
// });

const sliderWrapperStyles = css({
  padding: `calc(${thumbSize}px / 2 - ${trackHeight}px / 2) 0`,
  width: '100%', // Specific width is required for Firefox.
});

const sliderStyles = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  userSelect: 'none',
  touchAction: 'none',
  width: '100%',

  '&[data-orientation="horizontal"]': {
    height: 20,
  },
});

const trackStyles = css({
  backgroundColor: cssVar('highlightColor'),
  position: 'relative',
  flexGrow: 1,
  borderRadius: '9999px',
  height: 4,
});

const rangeStyles = css({
  position: 'absolute',
  backgroundColor: brand400.rgb,
  borderRadius: '9999px',
  height: '100%',
});

const thumbStyles = css({
  all: 'unset',
  boxShadow: `0px 2px 20px ${transparency(grey700, 0.04)},
  0px 2px 8px ${transparency(offBlack, 0.02)}`,

  border: `${thumbBorderWidth}px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '8px',

  height: `${thumbSize}px`,
  width: `${thumbSize}px`,

  background: cssVar('backgroundColor'),

  cursor: 'pointer',
  display: 'block',
  backgroundColor: cssVar('backgroundColor'),
  // '&:hover': { backgroundColor: 'rgba(47, 65, 95, 0.04)' },
  // '&:focus': { boxShadow: `0 0 0 5px rgba(47, 65, 95, 0.04)` },
});

interface SliderProps {
  readonly onChange?: (value: number) => void;
  readonly onFocus?: InputHTMLAttributes<HTMLInputElement>['onFocus'];
  readonly max?: number;
  readonly min?: number;
  readonly step?: number;
  readonly value?: number;
  readonly color?: AvailableSwatchColor;
}

export const Slider = ({
  onChange = noop,
  onFocus = noop,
  max,
  min,
  step,
  value,
  color: colorName,
}: SliderProps): ReturnType<FC> => {
  const color = baseSwatches[colorName || 'Perfume'];
  return (
    <div css={sliderWrapperStyles}>
      <SliderUI.Root
        css={sliderStyles}
        value={[Number(value)]}
        onValueChange={(values) => values.map(onChange)}
        onFocus={onFocus}
        min={min}
        max={max}
        step={step}
      >
        <SliderUI.Track css={trackStyles}>
          <SliderUI.Range
            css={[rangeStyles, color && { backgroundColor: color.rgb }]}
          />
        </SliderUI.Track>
        <SliderUI.Thumb css={thumbStyles} />
      </SliderUI.Root>
    </div>
  );
};
