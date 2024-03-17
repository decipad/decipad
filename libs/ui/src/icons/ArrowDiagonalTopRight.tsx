import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ArrowDiagonalTopRight = ({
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
        d="m4.298 11.952 5-5"
      />
      <path
        fill="currentColor"
        d="M12 4.962V8.57a.6.6 0 0 1-1.024.425L7.367 5.386a.6.6 0 0 1 .425-1.024H11.4a.6.6 0 0 1 .6.6"
      />
    </svg>
  );
};
