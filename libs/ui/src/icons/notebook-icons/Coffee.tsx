import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Coffee = ({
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
        stroke="currentColor"
        d="M3.5 5H3a2 2 0 0 0-2 2v2.5a2 2 0 0 0 2 2h.5M15.5 2H4v10.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2z"
      />
    </svg>
  );
};
