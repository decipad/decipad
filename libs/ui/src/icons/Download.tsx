import type { SVGProps } from 'react';
import { memo } from 'react';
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
      viewBox="0 0 16 16"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={1.2}
        d="M8 1.75v6.5"
      />
      <path
        fill="currentColor"
        d="M7.576 9.826 5.024 7.274A.6.6 0 0 1 5.45 6.25h5.103a.6.6 0 0 1 .424 1.024L8.424 9.826a.6.6 0 0 1-.848 0"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={1.2}
        d="M3 9v2a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9"
      />
    </svg>
  );
};
