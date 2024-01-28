import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const PieChartSlash = ({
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
      <g clipPath="url(#PieChartSlash_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          stroke="currentColor"
          d="M27.368 23.615a8.001 8.001 0 0 1-9.672 4.546 8 8 0 0 1-5.56-9.128 8.003 8.003 0 0 1 4.664-5.869M28 20.502a8.004 8.004 0 0 0-8-8.002v8.002h8Z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M28 20.5a7.999 7.999 0 0 0-8-8v8z"
        />
      </g>
      <defs>
        <clipPath id="PieChartSlash_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
