import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Sketch = ({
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
      <g clipPath="url(#Sketch_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path fill="currentColor" d="m14 19 4.496-4.497 2 3.5-3 3L14 19" />
        <path
          stroke="currentColor"
          d="M14 29.82c4.928-4.475 10.766 3.35 15.615-2.944M21.002 25.666c2.452 1.05 4.327 1.546 6.138-.805M15.363 10.884l4.247 4.246 1.757 6.736-6.736-1.757-4.247-4.247"
        />
        <path
          stroke="currentColor"
          d="M20.488 18.937s-.879-.586-1.757.293c-.879.878-.293 1.757-.293 1.757M13.752 18.937l4.686-4.686"
        />
      </g>
      <defs>
        <clipPath id="Sketch_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
