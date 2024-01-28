import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Slider = ({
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
      <g clipPath="url(#Slider_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          fill="currentColor"
          d="M31 19.5H9a1 1 0 1 0 0 2h22a1 1 0 1 0 0-2"
        />
        <path
          fill="currentColor"
          d="M31 19.5h-7a1 1 0 1 0 0 2h7a1 1 0 1 0 0-2"
        />
        <g filter="url(#Slider_svg__b)">
          <path
            fill="currentColor"
            d="M25 20.5a5 5 0 1 0-10 0 5 5 0 0 0 10 0"
          />
          <path
            stroke="currentColor"
            d="M25.65 20.5a5.65 5.65 0 1 0-11.3 0 5.65 5.65 0 0 0 11.3 0Z"
          />
        </g>
      </g>
      <defs>
        <clipPath id="Slider_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
        <filter
          id="Slider_svg__b"
          width={34.3}
          height={34.3}
          x={2.85}
          y={4.45}
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity={0} result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          />
          <feOffset dy={1.1} />
          <feGaussianBlur stdDeviation={5.5} />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix values="0 0 0 0 0.185417 0 0 0 0 0.254948 0 0 0 0 0.370833 0 0 0 0.04 0" />
          <feBlend
            in2="BackgroundImageFix"
            result="effect1_dropShadow_472_1445"
          />
          <feBlend
            in="SourceGraphic"
            in2="effect1_dropShadow_472_1445"
            result="shape"
          />
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          />
          <feOffset dy={1.1} />
          <feGaussianBlur stdDeviation={2.2} />
          <feComposite in2="hardAlpha" k2={-1} k3={1} operator="arithmetic" />
          <feColorMatrix values="0 0 0 0 0.0456944 0 0 0 0 0.118665 0 0 0 0 0.233333 0 0 0 0.02 0" />
          <feBlend in2="shape" result="effect2_innerShadow_472_1445" />
        </filter>
      </defs>
    </svg>
  );
};
