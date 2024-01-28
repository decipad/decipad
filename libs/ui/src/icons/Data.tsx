import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Data = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M15.5 2.75C15.5 3.855 12.116 5 8.25 5S1 3.855 1 2.75 4.384.5 8.25.5s7.25 1.145 7.25 2.25Z"
      />
      <path
        fill="currentColor"
        d="M15.5 7.75c0 1.105-3.384 2.25-7.25 2.25S1 8.855 1 7.75"
      />
      <path
        stroke="currentColor"
        d="M15.5 7.75c0 1.105-3.384 2.25-7.25 2.25S1 8.855 1 7.75"
      />
      <path
        fill="currentColor"
        d="M15.5 2.75v10c0 1.105-3.384 2.25-7.25 2.25S1 13.855 1 12.75v-10"
      />
      <path
        stroke="currentColor"
        d="M15.5 2.75v10c0 1.105-3.384 2.25-7.25 2.25S1 13.855 1 12.75v-10"
      />
    </svg>
  );
};
