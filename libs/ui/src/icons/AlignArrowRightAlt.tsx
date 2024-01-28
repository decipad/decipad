import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const AlignArrowRightAlt = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 11 11"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path fill="currentColor" d="M10 .5v9.667Z" />
      <path stroke="currentColor" d="M10 .5v9.667" />
      <path fill="currentColor" d="M0 5.333h7Z" />
      <path stroke="currentColor" d="M0 5.333h7" />
      <path fill="currentColor" d="M4.667 3.166 7 5.333 4.667 7.499" />
      <path stroke="currentColor" d="M4.667 3.166 7 5.333 4.667 7.499" />
    </svg>
  );
};
