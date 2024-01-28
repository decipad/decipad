import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Briefcase = ({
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
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M3.167 7c0-.736.596-1.333 1.333-1.333h7c.736 0 1.333.597 1.333 1.333v5c0 .736-.597 1.333-1.333 1.333h-7A1.333 1.333 0 0 1 3.167 12V7"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M5.834 5.5V5c0-.736.596-1.333 1.333-1.333h1.667c.736 0 1.333.597 1.333 1.333v.5M3.334 9.333h9.333M5.834 8.333V10M10.167 8.333V10"
      />
    </svg>
  );
};
