import { css } from '@emotion/react';
import {
  black,
  OpaqueColor,
  strongOpacity,
  transparency,
  weakOpacity,
} from '../../primitives';

const counterWrapperStyles = (color: string | OpaqueColor | undefined) =>
  css({
    padding: '4px 6px',
    aspectRatio: '1 / 1',
    background: color
      ? typeof color === 'string'
        ? color
        : transparency(color, weakOpacity).rgba
      : transparency(black, weakOpacity).rgba,
    color: transparency(black, strongOpacity).rgba,
    borderRadius: '6px',
  });

interface CounterProps {
  readonly n: number;
  readonly color?: OpaqueColor | string;
}

export const Counter: React.FC<CounterProps> = ({ n, color }) => {
  return <div css={counterWrapperStyles(color)}>{n}</div>;
};
