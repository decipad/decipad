import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Leaf = ({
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
        d="M4.75 13.5c0-5.6 14.5-8.25 14.5-8.25s-1 14.5-7.25 14.5c-4 0-7.25-2.25-7.25-6.25Z"
      />
      <path stroke="currentColor" d="M4.75 19.75s3.25-5.25 7.5-7.5" />
    </svg>
  );
};
