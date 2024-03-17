import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ThumbsDown = ({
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
      <path
        fill="currentColor"
        fillOpacity={0.1}
        d="M6.903 9.5v2c0 .398.16.78.447 1.06.286.282.673.44 1.077.44l2.033-4.5V3H4.729a1.026 1.026 0 0 0-.67.238.996.996 0 0 0-.346.612l-.701 4.5a.985.985 0 0 0 .237.806 1.015 1.015 0 0 0 .779.344h2.875M10.46 3h1.524c.27 0 .528.105.718.293.19.187.298.442.298.707v3.5c0 .265-.107.52-.298.707-.19.188-.449.293-.718.293H10.46"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M10.46 3h1.524c.27 0 .528.105.718.293.19.187.298.442.298.707v3.5c0 .265-.107.52-.298.707-.19.188-.449.293-.718.293H10.46m-3.557 1v2c0 .398.16.78.447 1.06.286.282.673.44 1.077.44l2.033-4.5V3H4.729a1.026 1.026 0 0 0-.67.238.996.996 0 0 0-.346.612l-.701 4.5a.985.985 0 0 0 .237.806 1.015 1.015 0 0 0 .779.344h2.875"
      />
    </svg>
  );
};
