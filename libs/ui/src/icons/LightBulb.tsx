import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const LightBulb = ({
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
        fill="currentColor"
        d="M10.2 17.25h4ZM6.95 10.5c0-2.5 1.75-5.25 5.25-5.25S17.45 8 17.45 10.5c0 4-3 4.5-3 6v2.25a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1V16.5c0-1.5-3-2-3-6"
      />
      <path
        stroke="currentColor"
        d="M10.2 17.25h4M6.95 10.5c0-2.5 1.75-5.25 5.25-5.25S17.45 8 17.45 10.5c0 4-3 4.5-3 6v2.25a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1V16.5c0-1.5-3-2-3-6Z"
      />
    </svg>
  );
};
