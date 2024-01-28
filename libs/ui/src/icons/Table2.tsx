import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Table2 = ({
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
        strokeWidth={1.2}
        d="M14.543 5.3v6.5a2.4 2.4 0 0 1-2.4 2.4H3.857a2.4 2.4 0 0 1-2.4-2.4V5.3a2.4 2.4 0 0 1 2.4-2.4h8.286a2.4 2.4 0 0 1 2.4 2.4Z"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeWidth={1.2}
        d="M3.857 2.9h8.286a2.4 2.4 0 0 1 2.4 2.4v1.162H1.457V5.3a2.4 2.4 0 0 1 2.4-2.4Z"
      />
      <path
        stroke="currentColor"
        strokeWidth={1.2}
        d="M2.048 10.2h13.095M8 6.3v8"
      />
    </svg>
  );
};
