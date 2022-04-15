import { swatchBorderColor } from '../../primitives';

export const Check = (): ReturnType<React.FC> => (
  <svg viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Check</title>
    <path
      d="M0.75 4.75L3 7.25L9.25 0.75"
      stroke={swatchBorderColor}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M0.75 4.75L3 7.25L9.25 0.75"
      stroke={swatchBorderColor}
      strokeOpacity="0.32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
