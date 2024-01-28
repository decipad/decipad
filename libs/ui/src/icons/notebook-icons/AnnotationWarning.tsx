import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const AnnotationWarning = ({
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
        d="M3.167 5c0-.737.597-1.333 1.333-1.333h7c.736 0 1.333.596 1.333 1.333v5c0 .736-.597 1.333-1.333 1.333H9.75l-1.75 2-1.75-2H4.5A1.333 1.333 0 0 1 3.167 10V5ZM8 5.834v1.333"
      />
      <path
        stroke="currentColor"
        d="M8.333 9.167a.333.333 0 1 1-.666 0 .333.333 0 0 1 .666 0Z"
      />
    </svg>
  );
};
