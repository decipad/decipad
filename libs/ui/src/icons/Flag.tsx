import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const FlagIcon = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M3.167 3.833v9"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M3.167 10.167V3.833S4 3.167 6 3.167s3 1 4.666 1c1.667 0 2.167-.334 2.167-.334L10.5 7l2.333 3.167s-.5.666-2.167.666C9 10.833 7.666 9.5 6 9.5c-1.667 0-2.833.667-2.833.667"
      />
    </svg>
  );
};
export default FlagIcon;
