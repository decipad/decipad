import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Graph = ({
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
        fill="currentColor"
        fillOpacity={0.1}
        d="M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4"
      />
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M5.334 8.5a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0m.76 1.241a2.666 2.666 0 1 1 0-2.482l3.617-2.261a2.667 2.667 0 1 1 5.223-.765 2.667 2.667 0 0 1-4.784 1.623L6.385 8.209a2.694 2.694 0 0 1 0 .582l3.765 2.353a2.667 2.667 0 1 1-.439.858l-3.617-2.26m6.173-3.908a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2m1.6 6.934a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0"
        clipRule="evenodd"
      />
    </svg>
  );
};
