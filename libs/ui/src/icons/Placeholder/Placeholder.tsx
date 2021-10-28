import { FC } from 'react';
import { cssVar } from '../../primitives';

export const Placeholder = (): ReturnType<FC> => {
  return (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <title>Placeholder</title>
      <g clipPath="url(#clip0_2059:5515)">
        <rect x="2" y="2" width="12" height="12" rx="6" fill="#ECF0F6" />
        <path
          d="M2 2L14 14"
          stroke={cssVar('weakTextColor')}
          strokeWidth="1.11429"
        />
        <path
          d="M14 2L2 14"
          stroke={cssVar('normalTextColor')}
          strokeWidth="1.11429"
        />
      </g>
      <rect
        x="2"
        y="2"
        width="12"
        height="12"
        rx="6"
        stroke={cssVar('weakTextColor')}
        strokeWidth="1.11429"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <clipPath id="clip0_2059:5515">
          <rect
            x="2"
            y="2"
            width="12"
            height="12"
            rx="6"
            fill={cssVar('backgroundColor')}
          />
        </clipPath>
      </defs>
    </svg>
  );
};
