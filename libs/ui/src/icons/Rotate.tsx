import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Rotate = ({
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
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="m7.5 10.333-1.666 1.5m0 0 1.666 1.5m-1.666-1.5h3a4 4 0 0 0 4-4M10.167 5.167h-3a4 4 0 0 0-4 4m7-4L8.5 6.667m1.666-1.5L8.5 3.667"
      />
    </svg>
  );
};
