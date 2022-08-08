import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar } from '../../primitives';

// html, body {
//   height: 100%;
//   background-image: linear-gradient(-105deg, #009acc, #363795);
// }

// .spinner {

//   & .path {
//   }

// }

// @keyframes rotate {
//   100% {
//     transform: rotate(360deg);
//   }
// }

// @keyframes dash {
//   0% {
//     stroke-dasharray: 1, 150;
//     stroke-dashoffset: 0;
//   }
//   50% {
//     stroke-dasharray: 90, 150;
//     stroke-dashoffset: -35;
//   }
//   100% {
//     stroke-dasharray: 90, 150;
//     stroke-dashoffset: -124;
//   }
// }

const spinnerStyles = css({
  animation: 'rotate 2s linear infinite',
  zIndex: 2,
  position: 'absolute',
  top: '50%',
  left: '50%',
  margin: '-25px 0 0 -25px',
  width: '50px',
  height: '50px',
});

const circleStyles = css({
  stroke: cssVar('normalTextColor'),
  strokeLinecap: 'round',
  animation: 'dash 1.5s ease-in-out infinite',
  '@keyframes rotate': {
    '100%': {
      transform: 'rotate(360deg)',
    },
  },

  '@keyframes dash': {
    '0%': {
      strokeDasharray: '1, 150',
      strokeDashoffset: 0,
    },
    '50%': {
      strokeDasharray: '90, 150',
      strokeDashoffset: -35,
    },
    '100%': {
      strokeDasharray: '90, 150',
      strokeDashoffset: -124,
    },
  },
});

export const Spinner: FC = () => (
  <svg css={spinnerStyles} viewBox="0 0 25 25">
    <circle
      css={circleStyles}
      cx="12.5"
      cy="12.5"
      r="10"
      fill="none"
      stroke-width="2.5"
    ></circle>
  </svg>
);
