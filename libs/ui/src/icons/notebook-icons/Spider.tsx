import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Spider = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 25"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        d="M7.75 13.5a4.25 4.25 0 0 1 8.5 0v2a4.25 4.25 0 0 1-8.5 0zM12 9.5v10M8.75 6.883c0-.902.731-1.633 1.633-1.633h3.234c.902 0 1.633.731 1.633 1.633 0 1.031-.836 1.867-1.867 1.867h-2.766A1.867 1.867 0 0 1 8.75 6.883ZM7.5 15.25l-1.433.521a2 2 0 0 0-1.317 1.88v2.099"
      />
      <path
        stroke="currentColor"
        d="m8 11.5-2.198-1.184a2 2 0 0 1-1.052-1.76V6.25M16.5 15.25l1.433.521a2 2 0 0 1 1.317 1.88v2.099M16 11.5l2.198-1.184a2 2 0 0 0 1.052-1.76V6.25"
      />
    </svg>
  );
};
