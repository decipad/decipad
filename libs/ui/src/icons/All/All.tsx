import { FC } from 'react';
import { cssVar } from '../../primitives';

export const All = (): ReturnType<FC> => {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke={cssVar('currentTextColor')}
    >
      <title>All</title>
      <path
        d="M8 2.5V13.5"
        stroke="#4D5664"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.23682 5.25L12.7631 10.75"
        stroke="#4D5664"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.23682 10.75L12.7631 5.25"
        stroke="#4D5664"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
