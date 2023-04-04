import { FC } from 'react';
import {
  teal100,
  blue100,
  orange100,
  grey100,
  teal50,
  teal400,
} from '../../primitives';

export const CTAMouseSparkle = (): ReturnType<FC> => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Mouse</title>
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

export const CTASparkles = (): ReturnType<FC> => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Sparkles</title>
    <rect width="32" height="32" rx="6" fill={grey100.rgb} />
    <path
      d="M19 8.75C19 11.5114 17.5114 14 14.75 14C17.5114 14 19 16.4886 19 19.25C19 16.4886 20.4886 14 23.25 14C20.4886 14 19 11.5114 19 8.75Z"
      fill="#E5E9F0"
      stroke="#777E89"
      stroke-width="1.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M12 16.75C12 18.4069 10.4068 20 8.75 20C10.4068 20 12 21.5931 12 23.25C12 21.5931 13.5932 20 15.25 20C13.5932 20 12 18.4069 12 16.75Z"
      stroke="#777E89"
      stroke-width="1.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const CTACards = (): ReturnType<FC> => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Cards</title>
    <rect width="32" height="32" rx="6" fill={orange100.rgb} />
    <rect
      x="12.1494"
      y="7.38184"
      width="12.1315"
      height="15.1643"
      rx="3"
      transform="rotate(10 12.1494 7.38184)"
      fill="#FFF7F0"
      stroke="#FFA347"
      stroke-width="1.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <rect
      x="8"
      y="9.83569"
      width="12.1315"
      height="15.1643"
      rx="3"
      fill="#FFA347"
    />
  </svg>
);

export const CTATable = (): ReturnType<FC> => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Table</title>
    <rect width="32" height="32" rx="6" fill={blue100.rgb} />
    <rect
      x="7.6"
      y="8.35"
      width="16.8"
      height="15.3"
      rx="3.4"
      fill="#EBF1FF"
      stroke="#5B85F7"
      stroke-width="1.2"
    />
    <path
      d="M8.8002 11.7C8.8002 10.485 9.78517 9.50002 11.0002 9.50002H21.0002C22.2152 9.50002 23.2002 10.485 23.2002 11.7V13.4H8.8002V11.7Z"
      fill="#84A3F9"
      stroke="#84A3F9"
      stroke-width="1.2"
    />
    <line
      x1="7.75"
      y1="18.275"
      x2="24.25"
      y2="18.275"
      stroke="#5B85F7"
      stroke-width="1.2"
    />
    <line
      x1="7.75"
      y1="13.4"
      x2="24.25"
      y2="13.4"
      stroke="#5B85F7"
      stroke-width="1.2"
    />
    <line
      x1="15.9"
      y1="24"
      x2="15.9"
      y2="14"
      stroke="#5B85F7"
      stroke-width="1.2"
    />
  </svg>
);
