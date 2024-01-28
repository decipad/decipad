import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const TableSlash = ({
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
      <g clipPath="url(#TableSlash_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M26 12.15H14a3.35 3.35 0 0 0-3.35 3.35v10c0 1.85 1.5 3.35 3.35 3.35h12c1.85 0 3.35-1.5 3.35-3.35v-10c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M10.65 15.5c0-1.85 1.5-3.35 3.35-3.35h12c1.85 0 3.35 1.5 3.35 3.35v1.35h-18.7V15.5Z"
        />
        <path stroke="currentColor" d="M11 22.35h18M20.15 16.5v13" />
      </g>
      <defs>
        <clipPath id="TableSlash_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
