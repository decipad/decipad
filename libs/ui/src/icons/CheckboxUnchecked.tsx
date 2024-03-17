import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CheckboxUnchecked = ({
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
        width={11.8}
        height={11.8}
        x={2.1}
        y={2.1}
        stroke="currentColor"
        strokeWidth={1.2}
        rx={2.4}
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.1}
        strokeWidth={1.2}
        d="m5.6 8.001 2 2.4 3.2-4"
      />
    </svg>
  );
};
