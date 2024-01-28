import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Rocket = ({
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
        d="M13.456 7.355a8 8 0 0 1 5.408-2.105h.386v.386a8 8 0 0 1-2.105 5.408l-6.15 6.704-4.243-4.243 6.704-6.15ZM7.25 17.25l-2.5 2.5M9.25 19.25l-.5.5M5.25 15.25l-.5.5M13 19.75l1.24-5.25L11 17.75zM6.75 13.5 10 10.25l-5.25 1z"
      />
    </svg>
  );
};
