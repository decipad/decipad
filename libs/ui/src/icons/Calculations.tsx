import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Calculations = ({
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
      <g clipPath="url(#Calculations_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M22 27.5v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1ZM12 28.935v-5.912c0-.236.252-.387.46-.275l5.068 2.728c.21.114.22.413.018.54L12.479 29.2a.313.313 0 0 1-.479-.264ZM15 18.85a3.35 3.35 0 1 0 0-6.7 3.35 3.35 0 0 0 0 6.7Z"
        />
        <path stroke="currentColor" d="m22 18.5 7-7m-7 0 7 7" />
      </g>
      <defs>
        <clipPath id="Calculations_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
