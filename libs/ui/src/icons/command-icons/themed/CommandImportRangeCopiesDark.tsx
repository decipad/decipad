import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CommandImportRangeCopiesDark = ({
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
      <rect width={40} height={40} fill="#29283A" rx={8} />
      <path
        stroke="#9B9AAC"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M12.75 14.75v1.5a2 2 0 0 0 2 2h1.5a2 2 0 0 0 2-2v-1.5a2 2 0 0 0-2-2h-1.5a2 2 0 0 0-2 2"
      />
      <g
        stroke="#9B9AAC"
        strokeLinecap="round"
        strokeLinejoin="round"
        clipPath="url(#CommandImportRangeCopiesDark_svg__a)"
      >
        <path strokeWidth={0.9} d="M25.5 13h-1.605C22.5 13 22 13.62 22 15.5" />
        <path d="m25 12 1 1-1 1" />
        <path strokeWidth={0.9} d="M25 16.5h3M26.5 15v3" />
      </g>
      <path
        fill="#1B1A28"
        stroke="#9B9AAC"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M12.75 23.75v1.5a2 2 0 0 0 2 2h1.5a2 2 0 0 0 2-2v-1.5a2 2 0 0 0-2-2h-1.5a2 2 0 0 0-2 2"
      />
      <path
        stroke="#9B9AAC"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M21.75 23.75v1.5a2 2 0 0 0 2 2h1.5a2 2 0 0 0 2-2v-1.5a2 2 0 0 0-2-2h-1.5a2 2 0 0 0-2 2"
      />
      <defs>
        <clipPath id="CommandImportRangeCopiesDark_svg__a">
          <path fill="#fff" d="M21 11h8v8h-8z" />
        </clipPath>
      </defs>
    </svg>
  );
};
