import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Csv = ({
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
      <g clipPath="url(#CSV_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          stroke="currentColor"
          d="M20.75 13.25h-5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h4.5m.5-14.5v3.5a2 2 0 0 0 2 2h3.5z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="m23.217 22.766.57 7.065a.4.4 0 0 0 .74.177l1.428-2.332a.4.4 0 0 1 .328-.19l3.393-.11a.4.4 0 0 0 .217-.727l-6.047-4.243a.4.4 0 0 0-.629.36Z"
        />
      </g>
      <defs>
        <clipPath id="CSV_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
