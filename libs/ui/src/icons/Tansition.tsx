import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Tansition = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 17"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g clipPath="url(#Tansition_svg__a)">
        <path
          fill="currentColor"
          d="M12 .5H4a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-8a4 4 0 0 0-4-4"
          opacity={0.1}
        />
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={1.4}
          d="m5.285 11.465 4.867-4.867"
        />
        <path
          fill="currentColor"
          d="M11.688 5.661v3.074a.6.6 0 0 1-1.025.424L7.59 6.085a.6.6 0 0 1 .425-1.024h3.074a.6.6 0 0 1 .6.6"
        />
      </g>
      <defs>
        <clipPath id="Tansition_svg__a">
          <path fill="#fff" d="M0 .5h16v16H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
