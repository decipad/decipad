import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Moon = ({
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
        d="M18.25 16.25c-1.015.54-2.02.5-3.25.5A7.25 7.25 0 0 1 7.75 9.5c0-1.23-.04-2.235.5-3.25-2.289 1.219-3.5 3.476-3.5 6.25A7.25 7.25 0 0 0 12 19.75c2.774 0 5.031-1.211 6.25-3.5ZM16 5.25c0 2.21-1.04 4.25-3.25 4.25 2.21 0 3.25 2.04 3.25 4.25 0-2.21 1.04-4.25 3.25-4.25C17.04 9.5 16 7.46 16 5.25Z"
      />
    </svg>
  );
};
