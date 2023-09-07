import { FC } from 'react';
import { cssVar } from '../../primitives';

interface PlusProps {
  readonly variant?: 'black';
  readonly disabled?: boolean;
}

export const Plus: FC<PlusProps> = ({ variant, disabled = false }) => {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <title>Plus</title>
      <path
        d="M10 6.5V14.5"
        stroke={
          disabled
            ? cssVar('iconColorDefault')
            : variant
            ? cssVar('iconColourBlackVariant')
            : cssVar('iconColorHeavy')
        }
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6 10.5H14"
        stroke={
          disabled
            ? cssVar('iconColorDefault')
            : variant
            ? cssVar('iconColourBlackVariant')
            : cssVar('iconColorHeavy')
        }
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
