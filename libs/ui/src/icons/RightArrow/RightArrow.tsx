import { FC } from 'react';
import { cssVar } from '../../primitives';

interface LeftArrowProps {
  title?: string;
}

export const RightArrow: FC<LeftArrowProps> = ({ title = 'Right Arrow' }) => (
  <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>{title}</title>
    <path
      d="M0.75 5.25L9.25 5.25"
      stroke={cssVar('currentTextColor')}
      stroke-width="1.4"
      stroke-linecap="round"
    />
    <path
      d="M11.8257 5.67426L8.27426 9.22574C7.89629 9.60371 7.25 9.33601 7.25 8.80147L7.25 1.69853C7.25 1.16399 7.89628 0.896284 8.27426 1.27426L11.8257 4.82574C12.0601 5.06005 12.0601 5.43995 11.8257 5.67426Z"
      fill={cssVar('currentTextColor')}
    />
  </svg>
);
