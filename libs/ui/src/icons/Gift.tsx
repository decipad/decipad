import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Gift = ({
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
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M13.5 6.171h-11a.5.5 0 0 0-.5.5v2a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        d="M13 9.171v4.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-4.5"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M13 9.171v4.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-4.5M8 6.171v8M10.831 5.465C10.12 6.171 8 6.171 8 6.171s0-2.118.706-2.831a1.503 1.503 0 0 1 2.125 2.125M5.169 5.465c.712.706 2.83.706 2.83.706s0-2.118-.705-2.831a1.503 1.503 0 0 0-2.125 2.125"
      />
    </svg>
  );
};
