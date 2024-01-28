import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Heading1 = ({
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
      <g fill="currentColor" clipPath="url(#Heading1_svg__a)">
        <path
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path d="M11.254 27V14.637h1.497v5.505h6.592v-5.505h1.498V27h-1.498v-5.53h-6.592V27h-1.497M27.967 14.637V27H26.47V16.206h-.072l-3.019 2.004V16.69l3.091-2.052h1.497" />
      </g>
      <defs>
        <clipPath id="Heading1_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
