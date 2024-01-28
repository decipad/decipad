import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const LogIn = ({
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
        strokeWidth={1.2}
        d="M2 8.5h6.5"
      />
      <path
        fill="currentColor"
        d="m10.076 8.924-2.552 2.552a.6.6 0 0 1-1.024-.424V5.949a.6.6 0 0 1 1.024-.425l2.552 2.552a.6.6 0 0 1 0 .848"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={1.2}
        d="M10 13.5h2a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"
      />
    </svg>
  );
};
