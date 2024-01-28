import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const PointChart = ({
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
        strokeWidth={1.2}
        d="M2 2.5v12h12"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={0.8}
        d="M11 10.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2M8 8.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2M5 11.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2M13 6.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2"
      />
    </svg>
  );
};
