import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Quote = ({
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
        fill="currentColor"
        stroke="currentColor"
        d="M4.75 7.25a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2v2.187a3 3 0 0 1-.965 2.204L8 13.75v-3H6.75a2 2 0 0 1-2-2zM12.75 13.25a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2v2.187a3 3 0 0 1-.965 2.204L16 19.75v-3h-1.25a2 2 0 0 1-2-2z"
      />
    </svg>
  );
};
