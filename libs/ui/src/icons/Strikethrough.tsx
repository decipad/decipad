import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Strikethrough = ({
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
        d="M3.2 8.559h9.518M12.061 5.933V5.77A1.97 1.97 0 0 0 10.092 3.8H5.826a1.97 1.97 0 0 0-1.97 1.97v.82a1.97 1.97 0 0 0 1.97 1.969h4.102M3.856 10.856v.328a1.97 1.97 0 0 0 1.97 1.97h4.266c1.088 0 1.97-.882 1.97-1.97V10.2"
      />
    </svg>
  );
};
