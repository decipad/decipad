import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Email = ({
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
        d="M3.167 5.667c0-.737.597-1.334 1.333-1.334h7c.736 0 1.333.597 1.333 1.334v5.666c0 .737-.597 1.333-1.333 1.333h-7a1.333 1.333 0 0 1-1.333-1.333V5.667"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.667 4.833 8 8.667l4.333-3.834"
      />
    </svg>
  );
};
