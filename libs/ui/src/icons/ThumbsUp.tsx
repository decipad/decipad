import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ThumbsUp = ({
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
        d="M9.097 7V5c0-.398-.16-.78-.447-1.06a1.537 1.537 0 0 0-1.077-.44L5.54 8v5.5h5.731c.245.003.483-.082.67-.238a.996.996 0 0 0 .346-.612l.701-4.5a.984.984 0 0 0-.237-.806A1.014 1.014 0 0 0 11.972 7H9.097M5.54 13.5H4.016c-.27 0-.528-.105-.718-.293A.992.992 0 0 1 3 12.5V9c0-.265.107-.52.298-.707.19-.188.449-.293.718-.293H5.54"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M5.54 13.5H4.016c-.27 0-.528-.105-.718-.293A.992.992 0 0 1 3 12.5V9c0-.265.107-.52.298-.707.19-.188.449-.293.718-.293H5.54m0 5.5V8m0 5.5h5.731c.245.003.483-.082.67-.238a.996.996 0 0 0 .346-.612l.701-4.5a.984.984 0 0 0-.237-.806A1.014 1.014 0 0 0 11.972 7H9.097V5c0-.398-.16-.78-.447-1.06a1.537 1.537 0 0 0-1.077-.44L5.54 8"
      />
    </svg>
  );
};
