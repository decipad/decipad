import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const DragHandle = ({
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
        fill="currentColor"
        d="M5.75 6.9a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5M10.25 6.9a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5M5.75 11.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5M10.25 11.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5"
      />
    </svg>
  );
};
