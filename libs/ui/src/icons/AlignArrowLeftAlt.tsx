import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const AlignArrowLeftAlt = ({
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
      <path fill="currentColor" d="M1 .5v9.667Z" />
      <path stroke="currentColor" d="M1 .5v9.667" />
      <path fill="currentColor" d="M4 5.333h7Z" />
      <path stroke="currentColor" d="M4 5.333h7" />
      <path fill="currentColor" d="M6.333 3.166 4 5.333l2.333 2.166" />
      <path stroke="currentColor" d="M6.333 3.166 4 5.333l2.333 2.166" />
    </svg>
  );
};
