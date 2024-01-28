import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Car = ({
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
        d="M18.25 17.75H5.75a1 1 0 0 1-1-1v-3.5a2 2 0 0 1 2-2h10.5a2 2 0 0 1 2 2v3.5a1 1 0 0 1-1 1Z"
      />
      <path
        stroke="currentColor"
        d="M8.5 14.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0ZM16.5 14.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0ZM18.25 11.25H5.75l.721-4.329A2 2 0 0 1 8.444 5.25h7.112a2 2 0 0 1 1.973 1.671l.721 4.329ZM6.75 18.25v1.5M17.25 18.25v1.5"
      />
    </svg>
  );
};
