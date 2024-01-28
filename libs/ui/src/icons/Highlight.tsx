import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Highlight = ({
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
        strokeWidth={1.235}
        d="M5 3.5v2.059c.686 1.235 1.647 4.035 1.647 5.353h3.706C10.353 9.676 12 5.559 12 5.559V3.5M7.059 13.794v-2.882H9.94v1.647l-2.882 1.235M5 5.559h7"
      />
    </svg>
  );
};
