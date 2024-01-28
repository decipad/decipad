import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const FilePlus = ({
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
        d="M11.25 19.75h-3.5a2 2 0 0 1-2-2V7.25a2 2 0 0 1 2-2H14l4.25 4.25v2.25M17 15.25v4.5M19.25 17.5h-4.5"
      />
      <path stroke="currentColor" d="M18 9.75h-4.25V5.5" />
    </svg>
  );
};
