import { FC } from 'react';

import { cssVar } from '../../primitives';

export const Refresh = (): ReturnType<FC> => {
  return (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <title>Refresh</title>
      <path
        d="M7.48293 3L5.75879 4.55172L7.48293 6.10345"
        stroke={cssVar('normalTextColor')}
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M6.44824 4.5517H8.86204C11.1473 4.5517 13 6.40431 13 8.68963V8.86204"
        stroke={cssVar('normalTextColor')}
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M9.55172 11.4483H7.13793C4.85261 11.4483 3 9.59566 3 7.31035V7.13794"
        stroke={cssVar('weakTextColor')}
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M8.51709 13L10.2412 11.4483L8.51709 9.89655"
        stroke={cssVar('weakTextColor')}
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
};
