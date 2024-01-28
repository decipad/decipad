import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ConnectTable = ({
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
      <g clipPath="url(#ConnectTable_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v34a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-34a8 8 0 0 0-8-8"
        />
        <path
          stroke="currentColor"
          d="M27.25 15.5c0 1.105-3.384 2.25-7.25 2.25s-7.25-1.145-7.25-2.25 3.384-2.25 7.25-2.25 7.25 1.145 7.25 2.25ZM20.25 22.75c-3.866 0-7.5-1.145-7.5-2.25M27.25 20.75V15.5"
        />
        <path
          stroke="currentColor"
          d="M20.25 27.75c-3.866 0-7.5-1.145-7.5-2.25v-10"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="m23.217 22.766.57 7.066a.4.4 0 0 0 .74.177l1.428-2.332a.4.4 0 0 1 .328-.191l3.393-.11a.4.4 0 0 0 .217-.726l-6.047-4.243a.4.4 0 0 0-.629.36Z"
        />
      </g>
      <defs>
        <clipPath id="ConnectTable_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
