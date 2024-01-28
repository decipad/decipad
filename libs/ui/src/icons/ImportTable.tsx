import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ImportTable = ({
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
      <g clipPath="url(#ImportTable_svg__a)">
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
          stroke="currentColor"
          d="M21.875 21.75h-1.842c-1.744 0-3.158 1.612-3.158 3.6v.15"
        />
        <path stroke="currentColor" d="m21.25 20.5 1.25 1.25L21.25 23" />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M10.65 15.5c0-1.85 1.5-3.35 3.35-3.35h12c1.85 0 3.35 1.5 3.35 3.35v1.35h-18.7V15.5Z"
        />
      </g>
      <defs>
        <clipPath id="ImportTable_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
