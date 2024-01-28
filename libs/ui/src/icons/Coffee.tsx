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
      viewBox="0 0 16 14"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        d="M3.5 3.5H3a2 2 0 0 0-2 2V8a2 2 0 0 0 2 2h.5"
      />
      <path
        stroke="currentColor"
        d="M3.5 3.5H3a2 2 0 0 0-2 2V8a2 2 0 0 0 2 2h.5"
      />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M15.5.5H4V11a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2z"
      />
    </svg>
  );
};
