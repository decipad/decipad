import type { SVGProps } from 'react';

export const Mobile = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      role="img"
      {...props}
    >
      <title>Mobile</title>
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M3 3.655C3 2.741 3.618 2 4.38 2h7.24c.763 0 1.38.741 1.38 1.655v8.69c0 .914-.617 1.655-1.38 1.655H4.38C3.617 14 3 13.259 3 12.345z"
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
