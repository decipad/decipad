import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Link = ({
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
        strokeWidth={1.3}
        d="M6.933 8.534a2.667 2.667 0 0 0 4.021.288l1.6-1.6a2.667 2.667 0 0 0-3.77-3.77l-.918.912"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M9.065 7.466a2.667 2.667 0 0 0-4.021-.288l-1.6 1.6a2.667 2.667 0 0 0 3.77 3.771l.913-.912"
      />
    </svg>
  );
};
