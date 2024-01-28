import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const LeftArrowShort = ({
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
      <path stroke="currentColor" d="M13.25 8.75h-8.5" />
      <path
        fill="currentColor"
        d="m2.174 8.326 3.552-3.552A.6.6 0 0 1 6.75 5.2v7.103a.6.6 0 0 1-1.024.424L2.174 9.174a.6.6 0 0 1 0-.848"
      />
    </svg>
  );
};
