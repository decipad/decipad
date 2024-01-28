import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ArrowUp = ({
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
        d="M8 13.5v-7"
      />
      <path
        fill="currentColor"
        d="m8.424 3.924 2.552 2.552a.6.6 0 0 1-.424 1.024H5.449a.6.6 0 0 1-.425-1.024l2.552-2.552a.6.6 0 0 1 .848 0"
      />
    </svg>
  );
};
