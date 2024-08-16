import type { SVGProps } from 'react';

export const Locked = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 10 10"
      role="img"
      {...props}
    >
      <title>Locked</title>
      <path
        stroke="#777E89"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.23 4.375V4.31c0-.65-.04-1.376.415-1.841.259-.266.678-.49 1.355-.49s1.097.224 1.356.49c.454.465.415 1.19.415 1.84v.066"
      />
      <path
        fill="#E5E9F0"
        stroke="#777E89"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.395 4.896c0-.23.186-.417.416-.417h4.375c.23 0 .417.187.417.417v2.292c0 .46-.373.833-.833.833H3.228a.833.833 0 0 1-.833-.833z"
      />
    </svg>
  );
};
