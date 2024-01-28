import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Bold = ({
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
        d="M4 3.167h5.333a2.667 2.667 0 1 1 0 5.333H4V3.167Z"
      />
      <path stroke="currentColor" d="M4 8.5h6a2.667 2.667 0 0 1 0 5.333H4z" />
    </svg>
  );
};
