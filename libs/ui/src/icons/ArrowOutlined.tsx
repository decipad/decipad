import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ArrowOutlined = ({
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
        fill="#fff"
        stroke="currentColor"
        d="M6 12.5a6 6 0 1 1 12 0 6 6 0 0 1-12 0Z"
      />
      <path stroke="currentColor" d="M9.5 12.5h5m0 0-1.562-2m1.562 2-1.562 2" />
    </svg>
  );
};
