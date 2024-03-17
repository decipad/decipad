import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const DeciAi = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g fill="currentColor" clipPath="url(#DeciAI_svg__a)">
        <path d="M4.285 3.822h1.858a.464.464 0 0 0 .464-.464V1.964a.464.464 0 0 1 .464-.464h1.393a.464.464 0 0 1 .464.464v1.394a.464.464 0 0 1-.464.464H7.071a.464.464 0 0 0-.464.464v1.857a.464.464 0 0 1-.464.464H4.285a.464.464 0 0 1-.464-.464V4.286a.464.464 0 0 1 .464-.464M3.822 11.716V9.858a.464.464 0 0 0-.464-.464H1.964A.464.464 0 0 1 1.5 8.93V7.537a.464.464 0 0 1 .464-.464h1.394a.464.464 0 0 1 .464.464V8.93a.464.464 0 0 0 .464.464h1.857a.464.464 0 0 1 .464.464v1.858a.464.464 0 0 1-.464.464H4.286a.464.464 0 0 1-.464-.464M11.715 12.176H9.856a.464.464 0 0 0-.464.464v1.393a.464.464 0 0 1-.464.465H7.536a.464.464 0 0 1-.464-.465V12.64a.464.464 0 0 1 .464-.464h1.393a.464.464 0 0 0 .464-.464V9.854a.464.464 0 0 1 .464-.464h1.858a.464.464 0 0 1 .464.464v1.858a.464.464 0 0 1-.465.464" />
        <path
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth={1.2}
          d="M10.427 4.851c-.27.365-.809.365-1.033.365.224 0 .763.073 1.033.365.27.292.344.724.36 1.028 0-.231.13-.78.359-1.028.27-.292.809-.365 1.033-.365-.224 0-.764 0-1.033-.365-.252-.34-.295-.76-.325-1.028a2.31 2.31 0 0 1-.394 1.028Z"
        />
        <path
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth={0.6}
          d="M13.1 7.497c-.18.27-.54.27-.69.27.15 0 .51.054.69.27.179.216.229.433.239.659 0-.172.087-.475.24-.659.18-.216.538-.27.688-.27-.15 0-.509 0-.689-.27a1.367 1.367 0 0 1-.24-.659c-.02.199-.078.417-.239.659Z"
        />
      </g>
      <defs>
        <clipPath id="DeciAI_svg__a">
          <path fill="#fff" d="M1.5 1.5h13v13h-13z" />
        </clipPath>
      </defs>
    </svg>
  );
};
