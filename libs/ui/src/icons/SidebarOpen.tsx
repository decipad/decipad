import { FC } from 'react';
import { cssVar } from '../primitives';

export const SidebarOpen = (): ReturnType<FC> => (
  <svg viewBox="0 0 18 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Sidebar Open</title>
    <path
      d="M12.5 0.75H5.5C4.39543 0.75 3.5 1.64543 3.5 2.75V11.25C3.5 12.3546 4.39543 13.25 5.5 13.25H12.5C13.6046 13.25 14.5 12.3546 14.5 11.25V2.75C14.5 1.64543 13.6046 0.75 12.5 0.75Z"
      fill={cssVar('backgroundColor')}
      stroke={cssVar('currentTextColor')}
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path d="M14.5 1H9.5V13H14.5V1Z" fill={cssVar('currentTextColor')} />
    <path
      d="M9.15029 1L9.15024 13"
      stroke={cssVar('currentTextColor')}
      strokeWidth="1.3"
    />
  </svg>
);
