import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Frame = ({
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
        d="m4.75 19.75 4.25-1 9.95-9.95a1 1 0 0 0 0-1.414l-1.837-1.835a1 1 0 0 0-1.414 0L5.75 15.5l-1 4.25ZM14.023 7.54l3 3"
      />
    </svg>
  );
};
