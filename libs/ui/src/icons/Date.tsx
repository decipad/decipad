import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Date = ({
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
        strokeWidth={1.3}
        d="M3 5.94c0-.795.618-1.44 1.38-1.44h7.24c.763 0 1.38.645 1.38 1.44v6.12c0 .795-.617 1.44-1.38 1.44H4.38c-.762 0-1.38-.645-1.38-1.44zM5 3.5v2M11 3.5v2M5 8h6"
      />
    </svg>
  );
};
