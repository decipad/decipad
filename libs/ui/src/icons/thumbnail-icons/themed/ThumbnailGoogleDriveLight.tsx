import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ThumbnailGoogleDriveLight = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 40"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <rect width={40} height={40} fill="#ECF0F6" rx={8} />
      <g clipPath="url(#ThumbnailGoogleDriveLight_svg__a)">
        <path
          fill="#0066DA"
          d="m11.512 26.315.882 1.523c.183.321.447.573.756.757l3.15-5.453H10c0 .355.092.71.275 1.031l1.237 2.142"
        />
        <path
          fill="#00AC47"
          d="m20 16.727-3.15-5.452c-.31.183-.573.435-.756.756l-5.82 10.08c-.179.314-.274.67-.274 1.031h6.3l3.7-6.415"
        />
        <path
          fill="#EA4335"
          d="M26.85 28.595a2.08 2.08 0 0 0 .756-.756l.366-.63 1.753-3.036c.183-.32.275-.676.275-1.03h-6.3l1.34 2.634 1.81 2.818"
        />
        <path
          fill="#00832D"
          d="m20 16.727 3.15-5.452A2.014 2.014 0 0 0 22.12 11H17.88c-.366 0-.722.103-1.03.275L20 16.727"
        />
        <path
          fill="#2684FC"
          d="M23.7 23.142h-7.4l-3.15 5.453c.31.183.664.274 1.03.274H25.82c.366 0 .722-.103 1.03-.274l-3.15-5.453"
        />
        <path
          fill="#FFBA00"
          d="m26.816 17.071-2.91-5.04a2.081 2.081 0 0 0-.756-.756L20 16.727l3.7 6.415h6.288c0-.355-.091-.71-.274-1.03l-2.898-5.041"
        />
      </g>
      <defs>
        <clipPath id="ThumbnailGoogleDriveLight_svg__a">
          <path fill="#fff" d="M10 11h20v17.869H10z" />
        </clipPath>
      </defs>
    </svg>
  );
};
