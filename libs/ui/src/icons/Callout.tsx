import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Callout = ({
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
      <g clipPath="url(#Callout_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          fill="currentColor"
          d="M28.35 12.5h-16.7a.65.65 0 1 0 0 1.3h16.7a.65.65 0 1 0 0-1.3M27 16.3H13a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2"
        />
        <path
          stroke="currentColor"
          d="M27 16.3H13a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2Z"
        />
        <path
          fill="currentColor"
          d="M28.35 23.8h-16.7a.65.65 0 0 0 0 1.3h16.7a.65.65 0 1 0 0-1.3M28.35 27.6h-16.7a.65.65 0 1 0 0 1.3h16.7a.65.65 0 1 0 0-1.3"
        />
      </g>
      <defs>
        <clipPath id="Callout_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
