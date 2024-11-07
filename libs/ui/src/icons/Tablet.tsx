import type { SVGProps } from 'react';

export const Tablet = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      role="img"
      {...props}
    >
      <title>Tablet</title>
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M10.476 14H5.524C4.682 14 4 13.259 4 12.345v-8.69C4 2.741 4.682 2 5.524 2h4.952C11.318 2 12 2.741 12 3.655v8.69c0 .914-.682 1.655-1.524 1.655"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M8.5 12h-1"
      />
    </svg>
  );
};
