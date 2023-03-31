import { css, CSSObject } from '@emotion/react';
import { ReactNode } from 'react';
import {
  black,
  cssVar,
  OpaqueColor,
  orange500,
  transparency,
  weakOpacity,
} from '../../primitives';

const borderStyles: Record<NonNullable<DotProps['border']>, CSSObject> = {
  publish: {
    '::before': {
      border: `2px solid ${cssVar('backgroundColor')}`,
    },
  },
  workspace: {
    '::before': {
      border: `1.11px solid ${transparency(black, 0.3).rgba}`,
    },
  },
  notification: {
    '::before': {
      border: `2px solid ${cssVar('buttonSecondaryBackground')}`,
    },
  },
};

const styles = (
  color: OpaqueColor,
  size: number,
  square: boolean,
  transform: boolean
) => {
  return css({
    position: 'absolute',
    display: 'contents',
    '::before': {
      position: 'absolute',
      transform: transform ? 'translate(2px, -2.5px) rotate(10deg)' : 'none',
      borderRadius: square ? '4px' : '50%',
      width: size,
      height: size,
      backgroundColor: transform
        ? transparency(color, weakOpacity).rgba
        : color.hex,
      content: '" "',
    },
  });
};

type DotProps = {
  readonly children?: ReactNode;
  readonly top?: number;
  readonly left?: number;
  readonly right?: number;
  readonly bottom?: number;
  readonly size?: number;
  readonly border?: 'publish' | 'workspace' | 'notification';
  readonly square?: boolean;
  readonly visible?: boolean;
  readonly drunkMode?: boolean;
  readonly color?: OpaqueColor;
};

export const Dot = ({
  top,
  left,
  right,
  bottom,
  size = 10,
  color = orange500,
  visible = true,
  square = false,
  drunkMode = false,
  border = 'workspace',
  children,
}: DotProps) => {
  const elem = (
    <span
      css={[
        styles(color, size, square, false),
        !visible && css({ '::before': { opacity: 0 } }),
        css([
          { '::before': { top, left, right, bottom } },
          borderStyles[border],
        ]),
      ]}
    >
      {children}
    </span>
  );
  return drunkMode ? (
    <span
      css={css({
        transform: 'translate(0, -6px)',
      })}
    >
      <span
        css={[
          styles(color, size, square, true),
          !visible && css({ '::before': { opacity: 0 } }),
          css([
            { '::before': { top, left, right, bottom } },
            borderStyles[border],
          ]),
        ]}
      >
        {children}
      </span>
      {elem}
    </span>
  ) : (
    elem
  );
};
