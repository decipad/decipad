import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const BarChartSlash = ({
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
      <g clipPath="url(#BarChartSlash_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M14.225 16.375H13.4c-.911 0-1.65.575-1.65 1.283v7.059c0 .709.739 1.283 1.65 1.283h.825c.911 0 1.65-.575 1.65-1.283v-7.059c0-.708-.739-1.283-1.65-1.283ZM20.55 12.25h-.826c-.911 0-1.65.535-1.65 1.196v11.358c0 .66.739 1.196 1.65 1.196h.825c.912 0 1.65-.535 1.65-1.196V13.446c0-.66-.739-1.196-1.65-1.196Z"
        />
        <path stroke="currentColor" d="M11.75 28.75h16.5" />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M26.6 16.375h-.825c-.911 0-1.65.575-1.65 1.283v7.059c0 .709.739 1.283 1.65 1.283h.825c.911 0 1.65-.575 1.65-1.283v-7.059c0-.708-.739-1.283-1.65-1.283Z"
        />
      </g>
      <defs>
        <clipPath id="BarChartSlash_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
