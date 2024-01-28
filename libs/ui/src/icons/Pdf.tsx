import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Pdf = ({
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
        d="M1.5 12V8.77m0 0V5h1.8c.663 0 1.2.482 1.2 1.077v1.615c0 .595-.537 1.077-1.2 1.077H1.5M7.786 5H6.5v7h1.286c.947 0 1.714-.964 1.714-2.154V7.154C9.5 5.964 8.733 5 7.786 5M14.5 5h-3v3.23m0 0V12m0-3.77h3"
      />
    </svg>
  );
};
