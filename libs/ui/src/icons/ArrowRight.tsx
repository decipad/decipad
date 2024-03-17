import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ArrowRight = ({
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
        strokeWidth={1.4}
        d="M2.75 8h7"
      />
      <path
        fill="currentColor"
        d="m12.826 8.424-2.552 2.552a.6.6 0 0 1-1.024-.425V5.45a.6.6 0 0 1 1.024-.425l2.552 2.552a.6.6 0 0 1 0 .848"
      />
    </svg>
  );
};
