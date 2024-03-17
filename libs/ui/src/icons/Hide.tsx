import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Hide = ({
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
        strokeLinejoin="round"
        strokeWidth={1.034}
        d="M4.552 10.944C3.422 9.84 3 8.408 3 8c0-.69 1.207-4.31 5-4.31 1.238 0 2.2.385 2.935.928m1.634 2.002c.303.62.43 1.155.43 1.38 0 .69-1.206 4.31-4.999 4.31-.504 0-.963-.064-1.38-.177L12.57 6.62M13 3 3 13"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.034}
        d="M6.903 9.097a1.552 1.552 0 0 1 2.194-2.194"
      />
    </svg>
  );
};
