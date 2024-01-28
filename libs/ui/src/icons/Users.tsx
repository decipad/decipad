import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Users = ({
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
        strokeWidth={1.2}
        d="M11 12h1.3a.98.98 0 0 0 .989-1c-.068-2.167-.522-3.5-3.489-3.5-.524 0-1.1.2-1.3.3M10.049 7.5a2.25 2.25 0 1 0-2.17-2.848"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M8.799 6.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0M6.549 9.25c-2.968 0-3.993 1.333-4.206 3.501-.053.55.403.999.956.999h6.5c.552 0 1.009-.45.955-.999-.213-2.168-1.238-3.501-4.205-3.501"
      />
    </svg>
  );
};
