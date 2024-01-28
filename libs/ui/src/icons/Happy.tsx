import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Happy = ({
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
        d="M8.75 5.25h6.5a4 4 0 0 1 4 4v6.5a4 4 0 0 1-4 4h-6.5a4 4 0 0 1-4-4v-6.5a4 4 0 0 1 4-4Z"
      />
      <path
        stroke="currentColor"
        d="M7.75 13.25S9 15.75 12 15.75s4.25-2.5 4.25-2.5"
      />
      <path
        fill="currentColor"
        d="M14 11.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2M10 11.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2"
      />
    </svg>
  );
};
