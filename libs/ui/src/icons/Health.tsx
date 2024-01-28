import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Health = ({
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
        d="M18.006 12.5 12 6.494A4.247 4.247 0 0 0 5.994 12.5L12 18.506a4.247 4.247 0 0 0 6.006-6.006ZM9 15.5l6-6"
      />
    </svg>
  );
};
