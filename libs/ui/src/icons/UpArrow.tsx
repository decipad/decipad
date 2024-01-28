import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const UpArrow = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 12 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path fill="currentColor" d="M11.5 7 6.25 1.5 1 7" />
      <path stroke="currentColor" d="M11.5 7 6.25 1.5 1 7" />
      <path fill="currentColor" d="M6.25 16V2.5Z" />
      <path stroke="currentColor" d="M6.25 16V2.5" />
    </svg>
  );
};
