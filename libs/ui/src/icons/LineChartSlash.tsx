import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const LineChartSlash = ({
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
      <g clipPath="url(#LineChartSlash_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path stroke="currentColor" d="M11.75 12.25v16.5h16.5" />
        <path
          stroke="currentColor"
          d="m27.563 14.313-4.66 8.62-3.361-3.385-4.355 5.077"
        />
      </g>
      <defs>
        <clipPath id="LineChartSlash_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
