import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CreditCard = ({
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
        d="M3 5.569c0-.762.617-1.38 1.379-1.38h7.242c.761 0 1.379.618 1.379 1.38v5.862a1.38 1.38 0 0 1-1.38 1.38H4.38a1.38 1.38 0 0 1-1.38-1.38V5.57"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M3.172 7.293h9.656M5.069 10.052h1.724M10.586 10.052h.345"
      />
    </svg>
  );
};
