import { FC } from 'react';
import { cssVar } from '../../primitives';

export const NestIndicator = (): ReturnType<FC> => (
  <svg viewBox="0 0 12 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Nest Indicator</title>
    <path
      d="M1 4V12C1 13.1046 1.89543 14 3 14H11"
      stroke={cssVar('currentTextColor')}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="0.1 3"
    />
  </svg>
);
