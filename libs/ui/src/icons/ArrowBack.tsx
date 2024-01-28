import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ArrowBack = ({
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
        d="M13.25 8.5h-7"
      />
      <path
        fill="currentColor"
        d="m3.174 8.076 2.552-2.552a.6.6 0 0 1 1.024.425v5.103a.6.6 0 0 1-1.024.424L3.174 8.924a.6.6 0 0 1 0-.848"
      />
    </svg>
  );
};
