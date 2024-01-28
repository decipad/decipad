import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const BooleanCheckboxUnselected = ({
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
      <g
        stroke="currentColor"
        clipPath="url(#BooleanCheckboxUnselected_svg__a)"
      >
        <path d="M12 1H4A3.5 3.5 0 0 0 .5 4.5v8A3.5 3.5 0 0 0 4 16h8a3.5 3.5 0 0 0 3.5-3.5v-8A3.5 3.5 0 0 0 12 1Z" />
        <path d="m4.5 8.25 2.5 2.5 4.5-4.5" />
      </g>
      <defs>
        <clipPath id="BooleanCheckboxUnselected_svg__a">
          <path fill="#fff" d="M0 .5h16v16H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
