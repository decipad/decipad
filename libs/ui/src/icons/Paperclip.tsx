import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Paperclip = ({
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
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="m13 8.466-4.218 4.076c-1.323 1.277-3.467 1.277-4.79 0a3.195 3.195 0 0 1 .012-4.64l3.893-3.746a2.375 2.375 0 0 1 3.277 0 2.186 2.186 0 0 1-.008 3.174L7.23 11.111a1.282 1.282 0 0 1-1.77 0 1.18 1.18 0 0 1 0-1.71l3.26-3.149"
      />
    </svg>
  );
};
