import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Actions = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 14 12"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g stroke="currentColor" clipPath="url(#Actions_svg__a)">
        <path d="M1.4 10.74V1.46a.16.16 0 0 1 .16-.16h10.88a.16.16 0 0 1 .16.16v9.28a.16.16 0 0 1-.16.16H1.56a.16.16 0 0 1-.16-.16Z" />
        <path
          fill="currentColor"
          d="M9.4 10.74V1.46a.16.16 0 0 1 .16-.16h2.88a.16.16 0 0 1 .16.16v9.28a.16.16 0 0 1-.16.16H9.56a.16.16 0 0 1-.16-.16Z"
        />
        <path d="M10.32 2.78h1.36M10.32 5.18h1.36" />
      </g>
      <defs>
        <clipPath id="Actions_svg__a">
          <path fill="#fff" d="M0 .5h14v11H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
