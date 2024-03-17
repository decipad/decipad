import type { SVGProps } from 'react';
import { memo } from 'react';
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
      viewBox="0 0 16 16"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <rect
        width={12}
        height={12}
        x={2}
        y={2}
        fill="currentColor"
        fillOpacity={0.1}
        rx={6}
      />
      <rect
        width={12}
        height={12}
        x={2}
        y={2}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.114}
        rx={6}
      />
      <path stroke="currentColor" strokeWidth={1.114} d="M14 2 2 14" />
    </svg>
  );
};
