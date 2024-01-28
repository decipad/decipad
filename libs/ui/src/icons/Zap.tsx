import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Zap = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 10 14"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g clipPath="url(#Zap_svg__a)">
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M9.103 6.507a.383.383 0 0 0-.239-.272L6.103 5.2l.703-3.514a.383.383 0 0 0-.657-.337L.783 7.1a.383.383 0 0 0 .145.62L3.69 8.756l-.703 3.514a.383.383 0 0 0 .656.337l5.367-5.75a.383.383 0 0 0 .093-.35Z"
        />
      </g>
      <defs>
        <clipPath id="Zap_svg__a">
          <path fill="#fff" d="M0 .5h10v13H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
