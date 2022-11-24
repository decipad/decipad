import { css } from '@emotion/react';
import { FC } from 'react';
import {
  grey200,
  OpaqueColor,
  p12Bold,
  shortAnimationDuration,
  transparency,
} from '../../primitives';
import { colorSwatches, swatchNames } from '../../utils';

const containerStyles = (cursor: string) =>
  css(p12Bold, {
    aspectRatio: '1 / 1',
    minWidth: '28px',
    minHeight: '28px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor,

    '@supports not (aspect-ratio: 1 / 1)': {
      position: 'relative',
      paddingBottom: '100%',
      '> *': {
        position: 'absolute',
        top: 0,
        left: 0,
      },
    },
  });

const baseColors = swatchNames
  .filter((color) => color !== 'Catskill')
  .map((colorName) => colorSwatches[colorName].base);

const initialBackgroundStyles = (
  color: OpaqueColor,
  greyedOut: boolean,
  hoverSelector = 'svg:hover'
) =>
  css({
    transition: `fill ${shortAnimationDuration} ease-in-out`,
    fill: greyedOut ? grey200.rgb : color.rgb,
    [`${hoverSelector} &`]: {
      fill: transparency(greyedOut ? grey200 : color, 0.65).rgba,
    },
  });
const initialTextStyles = css(p12Bold, {
  dominantBaseline: 'central',
  textAnchor: 'middle',
  textTransform: 'uppercase',
  fontSize: '1.2em',
});

interface AvatarProps {
  readonly name: string;
  readonly roundedSquare?: boolean;

  readonly hoverSelector?: string;
  readonly greyedOut?: boolean;
  readonly cursor?: string;
}

export const Avatar = ({
  name,
  roundedSquare = false,
  hoverSelector,
  greyedOut = false,
  cursor = 'default',
}: AvatarProps): ReturnType<FC> => {
  const hashString = name
    .split('')
    .map((c: string) => c.charCodeAt(0))
    .reduce((a: number, b: number) => a + b, 0);
  const avatarColor = baseColors[hashString % baseColors.length];
  return (
    <div
      role="img"
      aria-label={`Avatar of user ${name[0]}`}
      css={containerStyles(cursor)}
    >
      <svg
        css={{
          width: '100%',
          height: '100%',
          borderRadius: roundedSquare ? '8px' : '50%',
        }}
      >
        <rect
          width="100%"
          height="100%"
          css={initialBackgroundStyles(avatarColor, greyedOut, hoverSelector)}
        />
        <text x="50%" y="50%" css={initialTextStyles}>
          {name[0]}
        </text>
      </svg>
    </div>
  );
};
