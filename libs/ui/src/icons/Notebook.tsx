import type { SVGProps } from 'react';

export const Notebook = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      role="img"
      {...props}
    >
      <title>Notebook</title>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect width="13" height="17" x="6" y="4" rx="2" />
        <path strokeLinecap="round" d="M15 10V8M4 9h4m-4 4h4m-4 4h4" />
      </g>
    </svg>
  );
};
