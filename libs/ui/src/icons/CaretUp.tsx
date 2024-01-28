import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CaretUp = ({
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
        fill="currentColor"
        d="M9.442 7.178 10.42 8.4c.666.832.999 1.248 1 1.598a1 1 0 0 1-.377.782C10.77 11 10.237 11 9.171 11H7.593c-1.139 0-1.708 0-1.985-.23a1 1 0 0 1-.362-.812c.015-.36.396-.782 1.157-1.628L7.491 7.12c.347-.386.52-.579.723-.645a.8.8 0 0 1 .544.016c.198.078.36.28.684.686"
      />
    </svg>
  );
};
