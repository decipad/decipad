import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Ruler = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 17 17"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M15.5 4.75 12.25 1.5 1 12.75 4.25 16z"
      />
      <path fill="currentColor" d="m2.64 11.11.86.89Z" />
      <path stroke="currentColor" d="m2.64 11.11.86.89" />
      <path fill="currentColor" d="M6.64 7.11 7.5 8Z" />
      <path stroke="currentColor" d="M6.64 7.11 7.5 8" />
      <path fill="currentColor" d="m10.64 3.11.86.89Z" />
      <path stroke="currentColor" d="m10.64 3.11.86.89" />
      <path fill="currentColor" d="m4.64 9.11.86.89Z" />
      <path stroke="currentColor" d="m4.64 9.11.86.89" />
      <path fill="currentColor" d="M8.64 5.11 9.5 6Z" />
      <path stroke="currentColor" d="M8.64 5.11 9.5 6" />
    </svg>
  );
};
