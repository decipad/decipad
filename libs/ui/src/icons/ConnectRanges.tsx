import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ConnectRanges = ({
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
      <g clipPath="url(#ConnectRanges_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M34 .5H6a6 6 0 0 0-6 6v28a6 6 0 0 0 6 6h28a6 6 0 0 0 6-6v-28a6 6 0 0 0-6-6"
        />
        <path
          fill="currentColor"
          d="M15 5.15H8A3.35 3.35 0 0 0 4.65 8.5v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35"
        />
        <path
          stroke="currentColor"
          d="M15 5.15H8A3.35 3.35 0 0 0 4.65 8.5v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M15 5.15H8A3.35 3.35 0 0 0 4.65 8.5v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          fill="currentColor"
          d="M8 5.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35H4.65V8.5c0-1.85 1.5-3.35 3.35-3.35"
        />
        <path
          stroke="currentColor"
          d="M8 5.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35H4.65V8.5c0-1.85 1.5-3.35 3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M8 5.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35H4.65V8.5c0-1.85 1.5-3.35 3.35-3.35Z"
        />
        <path
          fill="currentColor"
          d="M15 22.15H8a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35"
        />
        <path
          stroke="currentColor"
          d="M15 22.15H8a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M15 22.15H8a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          fill="currentColor"
          d="M8 22.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35H4.65V25.5c0-1.85 1.5-3.35 3.35-3.35"
        />
        <path
          stroke="currentColor"
          d="M8 22.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35H4.65V25.5c0-1.85 1.5-3.35 3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M8 22.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35H4.65V25.5c0-1.85 1.5-3.35 3.35-3.35Z"
        />
        <path
          fill="currentColor"
          d="M32 22.15h-7a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35"
        />
        <path
          stroke="currentColor"
          d="M32 22.15h-7a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M32 22.15h-7a3.35 3.35 0 0 0-3.35 3.35v7c0 1.85 1.5 3.35 3.35 3.35h7c1.85 0 3.35-1.5 3.35-3.35v-7c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          fill="currentColor"
          d="M25 22.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35h-13.7V25.5c0-1.85 1.5-3.35 3.35-3.35"
        />
        <path
          stroke="currentColor"
          d="M25 22.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35h-13.7V25.5c0-1.85 1.5-3.35 3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M25 22.15h7c1.85 0 3.35 1.5 3.35 3.35v3.35h-13.7V25.5c0-1.85 1.5-3.35 3.35-3.35Z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M27.429 13.12H24l5.571-7.62v5.38H33l-5.571 7.62v-5.38Z"
        />
      </g>
      <defs>
        <clipPath id="ConnectRanges_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
