import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Shapes = ({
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
        strokeWidth={1.3}
        d="M9.6 13.5v-2.4a1 1 0 0 1 1-1H13a1 1 0 0 1 1 1v2.4a1 1 0 0 1-1 1h-2.4a1 1 0 0 1-1-1ZM2.4 14.536v-4.499a.2.2 0 0 1 .296-.176l3.806 2.077a.2.2 0 0 1 .012.344l-3.807 2.422a.2.2 0 0 1-.307-.168ZM4.4 7.05a2.15 2.15 0 1 0 0-4.3 2.15 2.15 0 0 0 0 4.3Z"
      />
      <path
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="m9.2 7.3 5.2-5.2m-5.2 0 5.2 5.2"
      />
    </svg>
  );
};
