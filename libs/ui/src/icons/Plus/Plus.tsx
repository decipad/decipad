import { FC } from 'react';
import { cssVar } from '../../primitives';

export const Plus = (): ReturnType<FC> => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 6.5V14.5"
        stroke={cssVar('normalTextColor')}
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M6 10.5H14"
        stroke={cssVar('normalTextColor')}
        stroke-width="1.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
};
