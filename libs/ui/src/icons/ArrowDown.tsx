import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ArrowDown = ({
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
        strokeWidth={1.4}
        d="M7 3.5v7"
      />
      <path
        fill="currentColor"
        d="m6.576 13.076-2.552-2.552A.6.6 0 0 1 4.45 9.5h5.103a.6.6 0 0 1 .424 1.024l-2.552 2.552a.6.6 0 0 1-.848 0"
      />
    </svg>
  );
};
