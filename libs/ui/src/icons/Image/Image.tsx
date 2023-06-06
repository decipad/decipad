import { FC } from 'react';
import { cssVar } from '../../primitives';

export const Image = (): ReturnType<FC> => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Image</title>
    <rect width="40" height="40" rx="6" fill={cssVar('weakerSlashIconColor')} />
    <circle
      cx="13"
      cy="13"
      r="4"
      stroke={cssVar('strongSlashIconColor')}
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M6 30L10.5 25L15 30L25 14L34 30"
      stroke={cssVar('strongSlashIconColor')}
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

/*

<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="40" height="40" rx="6" fill="#D6E0FD"/>
<circle cx="13" cy="13" r="4" stroke="#3266F5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M6 30L10.5 25L15 30L25 14L34 30" stroke="#3266F5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
{cssVar('weakerSlashIconColor')}
{cssVar('strongSlashIconColor')}
*/
