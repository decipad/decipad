import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Export = ({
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
        d="M7.84 8.097V2.9M5.892 5.174 7.728 3.03c.059-.069.166-.069.225 0L9.79 5.174M9.464 9.553h1.949c.963 0 2.167 1.06 2.167 2.36 0 1.299-1.312 2.187-2.167 2.187H4.267c-.75 0-1.867-.974-1.867-2.274 0-1.299 1.118-2.273 1.867-2.273h1.949M6.58 11.826h2.626"
      />
    </svg>
  );
};
