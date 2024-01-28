import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CaretDown = ({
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
        d="M7.058 10.322 6.08 9.1c-.666-.833-1-1.249-1-1.599a1 1 0 0 1 .377-.783C5.73 6.5 6.263 6.5 7.329 6.5h1.578c1.139 0 1.707 0 1.985.23a1 1 0 0 1 .362.812c-.015.36-.396.782-1.157 1.628l-1.088 1.21c-.347.385-.521.578-.723.644a.8.8 0 0 1-.544-.016c-.198-.078-.36-.28-.684-.686"
      />
    </svg>
  );
};
