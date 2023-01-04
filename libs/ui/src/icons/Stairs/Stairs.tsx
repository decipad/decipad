import { FC } from 'react';
import { cssVar } from '../../primitives';

export const Stairs = (): ReturnType<FC> => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Stairs</title>
    <path
      d="M14.75 6.75H19.25V19.25H6.75V14.75H10.75V10.75H14.75V6.75Z"
      stroke={cssVar('currentTextColor')}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
