import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Result = ({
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
      <g clipPath="url(#Result_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M26 12.15H14a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h12c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          fill="currentColor"
          d="M24.35 25.5a4.35 4.35 0 1 0-8.7 0 4.35 4.35 0 0 0 8.7 0"
        />
        <path
          stroke="currentColor"
          d="M15.714 25.714h5.715m0 0-1.147-1.428m1.147 1.428-1.147 1.429M24.35 25.5a4.35 4.35 0 1 0-8.7 0 4.35 4.35 0 0 0 8.7 0Z"
        />
        <path
          fill="currentColor"
          d="M14 22v-7a.5.5 0 0 0-1 0v7a.5.5 0 0 0 1 0"
        />
      </g>
      <defs>
        <clipPath id="Result_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
