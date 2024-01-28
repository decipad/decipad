import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Show = ({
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
        strokeWidth={1.034}
        d="M13 8.81c0 .69-1.207 4.31-5 4.31S3 9.5 3 8.81C3 8.12 4.207 4.5 8 4.5s5 3.62 5 4.31"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.034}
        d="M8 10.362a1.552 1.552 0 1 0 0-3.103 1.552 1.552 0 0 0 0 3.103"
      />
    </svg>
  );
};
