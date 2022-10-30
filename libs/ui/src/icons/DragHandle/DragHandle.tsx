import { FC } from 'react';
import { cssVar } from '../../primitives';

export const DragHandle = (): ReturnType<FC> => (
  <svg viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Drag Handle</title>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M5.5 1.25C5.5 1.94036 4.94036 2.5 4.25 2.5C3.55964 2.5 3 1.94036 3 1.25C3 0.559644 3.55964 0 4.25 0C4.94036 0 5.5 0.559644 5.5 1.25ZM5.5 7.25C5.5 7.94036 4.94036 8.5 4.25 8.5C3.55964 8.5 3 7.94036 3 7.25C3 6.55964 3.55964 6 4.25 6C4.94036 6 5.5 6.55964 5.5 7.25ZM7.25 5.5C7.94036 5.5 8.5 4.94036 8.5 4.25C8.5 3.55964 7.94036 3 7.25 3C6.55964 3 6 3.55964 6 4.25C6 4.94036 6.55964 5.5 7.25 5.5ZM2.5 4.25C2.5 4.94036 1.94036 5.5 1.25 5.5C0.559644 5.5 0 4.94036 0 4.25C0 3.55964 0.559644 3 1.25 3C1.94036 3 2.5 3.55964 2.5 4.25Z"
      fill={cssVar('currentTextColor')}
    />
  </svg>
);
