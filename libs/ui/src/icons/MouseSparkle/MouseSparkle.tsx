import { FC } from 'react';
import { teal100, teal50, teal400 } from '../../primitives';

export const MouseSparkle = (): ReturnType<FC> => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Mouse Sparkle</title>
    <rect width="32" height="32" rx="6" fill={teal100.rgb} />
    <path
      d="M21.5 7.25V13.75"
      stroke={teal400.rgb}
      stroke-width="1.4"
      stroke-linecap="round"
    />
    <path
      d="M18.25 10.5H24.75"
      stroke={teal400.rgb}
      stroke-width="1.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M16.056 14.1814L6.68938 18.9596C6.34447 19.1355 6.42582 19.65 6.8082 19.7109L11.0498 20.3868C11.1828 20.408 11.2962 20.4948 11.3515 20.6176L13.4837 25.3518C13.6415 25.7022 14.1545 25.6501 14.2387 25.2751L16.6281 14.6253C16.7022 14.2948 16.3577 14.0275 16.056 14.1814Z"
      fill={teal50.rgb}
      stroke={teal400.rgb}
      stroke-width="1.3"
    />
  </svg>
);
