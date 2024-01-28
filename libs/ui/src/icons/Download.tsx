import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Download = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 17"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={1.2}
        d="M8 2.25v6.5"
      />
      <path
        fill="currentColor"
        d="M7.576 10.326 5.024 7.774A.6.6 0 0 1 5.45 6.75h5.103a.6.6 0 0 1 .424 1.024l-2.552 2.552a.6.6 0 0 1-.848 0"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={1.2}
        d="M3 9.5v2a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2"
      />
    </svg>
  );
};
