import { FC } from 'react';
import { cssVar } from '../../primitives';

export const Giphy = ({
  disabled = false,
}: {
  disabled?: boolean;
}): ReturnType<FC> => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 28 35"
    fill={cssVar(disabled ? 'iconColorSubdued' : 'iconColorHeavy')}
  >
    <title>Giphy</title>
    <g fillRule="evenodd" clipRule="evenodd">
      <path d="M0 3h4v29H0z" />
      <path d="M24 11h4v21h-4z" />
      <path d="M0 31h28v4H0z" />
      <path d="M0 0h16v4H0z" />
      <path d="M24 8V4h-4V0h-4v12h12V8" />
    </g>
  </svg>
);
