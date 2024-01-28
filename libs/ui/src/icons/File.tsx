import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const File = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 8 11"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g fill="currentColor" clipPath="url(#File_svg__a)">
        <path d="M3.333.5H0v10h8V4.875H3.333V.5" />
        <path d="M4.667.5v3.125H8L4.667.5" />
      </g>
      <defs>
        <clipPath id="File_svg__a">
          <path fill="#fff" d="M0 .5h8v10H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
