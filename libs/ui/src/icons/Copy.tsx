import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Copy = ({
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
        d="M6.5 15.75A1.75 1.75 0 0 1 4.75 14V7.25a2 2 0 0 1 2-2h6.75c.966 0 1.75.784 1.75 1.75"
      />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M17.25 9.25h-6.5a2 2 0 0 0-2 2v6.5a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2Z"
      />
    </svg>
  );
};
