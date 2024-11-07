import type { SVGProps } from 'react';

export const Desktop = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      role="img"
      {...props}
    >
      <title>Desktop</title>
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M2 4.065C2 3.201 2.741 2.5 3.655 2.5h8.69c.914 0 1.655.7 1.655 1.565v5.87c0 .864-.741 1.565-1.655 1.565h-8.69C2.741 11.5 2 10.8 2 9.935z"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M14 14H2"
      />
    </svg>
  );
};
