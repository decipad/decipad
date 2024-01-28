import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const DollarCircle = ({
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
        d="M6.998 2.257v1.749M6.998 12.75 7 15M4.137 12.754H8.31a2.187 2.187 0 0 0 0-4.373H5.687a2.187 2.187 0 0 1 0-4.373h3.936"
      />
    </svg>
  );
};
