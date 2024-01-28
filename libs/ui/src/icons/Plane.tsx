import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Plane = ({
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
        d="M10 8.907a4 4 0 0 1 1.172-2.829L12 5.25l.828.828A4 4 0 0 1 14 8.907v1.823l5.25 2.52v1.327a1 1 0 0 1-1.158.988L14 14.91v3.146l1.25.694v1h-6.5v-1l1.25-.625V14.91l-4.092.655a1 1 0 0 1-1.158-.988V13.25L10 10.73V8.907Z"
      />
    </svg>
  );
};
