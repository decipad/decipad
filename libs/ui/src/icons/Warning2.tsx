import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Warning2 = ({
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
        d="M8 14.5a6 6 0 1 0 0-12 6 6 0 0 0 0 12"
      />
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 5.016c.457 0 .828.37.828.828V7.5a.828.828 0 1 1-1.656 0V5.844c0-.457.37-.828.828-.828M8.828 10.811a.828.828 0 1 1-1.656 0 .828.828 0 0 1 1.656 0"
        clipRule="evenodd"
      />
    </svg>
  );
};
