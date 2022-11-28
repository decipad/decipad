import { css } from '@emotion/react';
import { FC } from 'react';
import {
  grey200,
  OpaqueColor,
  p12Medium,
  purple300,
  shortAnimationDuration,
  transparency,
} from '../../primitives';

const containerStyles = css(p12Medium, {
  aspectRatio: '1 / 1',
  minWidth: '28px',
  minHeight: '28px',

  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  cursor: 'default',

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

const initialBackgroundStyles = (
  // eslint-disable-next-line default-param-last
  hoverSelector = 'svg:hover',
  greyedOut: boolean,
  backgroundColor?: OpaqueColor,
  backgroundImage?: string
) => {
  const fill =
    backgroundColor?.rgb ?? (greyedOut ? grey200.rgb : purple300.rgb);
  return css({
    backgroundImage,
    transition: `fill ${shortAnimationDuration} ease-in-out`,
    fill,
    [`${hoverSelector} &`]: {
      fill: transparency(
        backgroundColor ?? greyedOut ? grey200 : purple300,
        0.65
      ).rgba,
    },
  });
};

const initialTextStyles = css(p12Medium, {
  dominantBaseline: 'central',
  textAnchor: 'middle',

  textTransform: 'uppercase',
});

interface AvatarProps {
  readonly name: string;
  readonly email?: string;
  readonly roundedSquare?: boolean;

  readonly hoverSelector?: string;
  readonly greyedOut?: boolean;
  readonly backgroundColor?: OpaqueColor;
}

export const Avatar = ({
  name,
  email,
  roundedSquare = false,
  hoverSelector,
  greyedOut = false,
  backgroundColor,
}: AvatarProps): ReturnType<FC> => {
  return (
    <div
      role="img"
      aria-label={`Avatar of user ${name[0]}`}
      css={containerStyles}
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
          css={initialBackgroundStyles(
            hoverSelector,
            greyedOut,
            backgroundColor,
            email
          )}
        />
        <text x="50%" y="50%" css={initialTextStyles}>
          {name[0]}
        </text>
      </svg>
    </div>
  );
};
