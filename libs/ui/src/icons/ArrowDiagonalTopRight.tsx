import type { SVGProps } from 'react';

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
      viewBox="0 0 16 17"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={1.4}
        d="m4.298 12.452 5-5"
      />
      <path
        fill="currentColor"
        d="M12 5.462V9.07a.6.6 0 0 1-1.024.425L7.367 5.886a.6.6 0 0 1 .425-1.024H11.4a.6.6 0 0 1 .6.6"
      />
    </svg>
  );
};
