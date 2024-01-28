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
      viewBox="0 0 24 25"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="m19.5 12.45-6.327 6.112c-1.984 1.917-5.2 1.917-7.185 0a4.792 4.792 0 0 1 .019-6.96l5.839-5.618c1.357-1.312 3.558-1.312 4.916 0a3.279 3.279 0 0 1-.013 4.762l-5.905 5.67a1.924 1.924 0 0 1-2.654 0 1.77 1.77 0 0 1 0-2.564l4.89-4.724"
      />
    </svg>
  );
};
