import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Trophy = ({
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
        d="M7.75 5.25h8.5v6.25a4.25 4.25 0 0 1-8.5 0zM16.5 7.25h.104a2.646 2.646 0 0 1 .904 5.134l-1.008.366M7.5 7.25h-.104a2.646 2.646 0 0 0-.904 5.134l1.008.366M12 16v3.5M8.75 19.75h6.5"
      />
    </svg>
  );
};
