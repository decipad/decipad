import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const AreaChartSlash = ({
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
      <g clipPath="url(#AreaChartSlash_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path stroke="currentColor" d="M11.75 12.25v16.5h16.5" />
        <path
          fill="currentColor"
          fillOpacity={0.6}
          d="M15.625 25.997H25.75c.622 0 1.125-.494 1.125-1.106v-3.235c0-.263-.095.36-.27.16l-2.314-2.653c-.291-.663-1.185-.518-1.649-.062l-.738.726a.854.854 0 0 1-1.245-.056l-1.378-1.623a1.14 1.14 0 0 0-1.712-.02l-2.791 3.136c-.18.2-.278.46-.278.729v2.902c0 .611.503 1.105 1.125 1.105v-.003"
        />
        <path
          stroke="currentColor"
          d="m15 21.8 2.45-3.61c.25-.37.667-.59 1.113-.59.449 0 .872.21 1.144.566l1.057 1.385a.943.943 0 0 0 1.41.1l1.162-1.14a.735.735 0 0 1 1.141.14l1.923 3.15"
        />
      </g>
      <defs>
        <clipPath id="AreaChartSlash_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
