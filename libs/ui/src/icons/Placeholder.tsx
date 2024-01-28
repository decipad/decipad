import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Placeholder = ({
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
        fill="currentColor"
        fillOpacity={0.1}
        d="M14 8.5a6 6 0 1 0-12 0 6 6 0 0 0 12 0"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.114}
        d="M14 8.5a6 6 0 1 0-12 0 6 6 0 0 0 12 0"
      />
      <path stroke="currentColor" strokeWidth={1.114} d="m14 2.5-12 12" />
    </svg>
  );
};
