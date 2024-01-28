import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ScatterPlotSlash = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 41"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g clipPath="url(#ScatterPlotSlash_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          stroke="currentColor"
          d="M11.75 12.25v16.5h16.5M24.125 23.25a1.375 1.375 0 1 0 0-2.75 1.375 1.375 0 0 0 0 2.75Z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M20 20.5a1.375 1.375 0 1 0 0-2.75 1.375 1.375 0 0 0 0 2.75Z"
        />
        <path
          stroke="currentColor"
          d="M15.875 24.625a1.375 1.375 0 1 0 0-2.75 1.375 1.375 0 0 0 0 2.75Z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M26.375 17.75a1.375 1.375 0 1 0 0-2.75 1.375 1.375 0 0 0 0 2.75Z"
        />
      </g>
      <defs>
        <clipPath id="ScatterPlotSlash_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
