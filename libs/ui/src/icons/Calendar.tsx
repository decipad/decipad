import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Calendar = ({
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
        d="M2.001 5.81c0-.915.741-1.656 1.655-1.656h8.69c.915 0 1.656.741 1.656 1.656v7.034c0 .915-.741 1.656-1.656 1.656h-8.69a1.655 1.655 0 0 1-1.655-1.656V5.81ZM4.686 2.5v2.897M11.313 2.5v2.897M4.485 7.465h7.035"
      />
    </svg>
  );
};
