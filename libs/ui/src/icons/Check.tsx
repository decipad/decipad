import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Check = ({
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
        d="M3.516 7.327a.7.7 0 1 0-1.032.946m1.032-.946-1.032.946m1.032-.946 3.846 4.2-1.032.946m-3.846-4.2 3.846 4.2m0 0L6.846 12l.526.462m-1.042.01a.7.7 0 0 0 1.042-.01m0 0 6.154-7m-6.154 7-1.052-.924 6.154-7m1.052.924a.7.7 0 1 0-1.052-.924m1.052.924-1.052-.924"
      />
    </svg>
  );
};
