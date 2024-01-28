import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const FileText = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 20 21"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        d="M6.458 16.541h7.083c.92 0 1.667-.746 1.667-1.666V8l-3.542-3.542H6.458c-.92 0-1.667.746-1.667 1.667v8.75c0 .92.746 1.666 1.667 1.666Z"
      />
      <path
        stroke="currentColor"
        d="M15 8.209H11.46V4.667M8.125 13.208h3.75M8.125 10.708h3.75"
      />
    </svg>
  );
};
