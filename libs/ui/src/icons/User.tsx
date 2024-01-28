import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const User = ({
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
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M8 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 13.5c.507-1.216 1.235-2.226 2.113-2.928C5.991 9.87 6.987 9.5 8 9.5c1.014 0 2.01.37 2.887 1.072.877.702 1.606 1.712 2.113 2.928"
      />
    </svg>
  );
};
