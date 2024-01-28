import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CheckboxUnchecked = ({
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
        stroke="currentColor"
        strokeWidth={1.2}
        d="M11.5 2.6h-7A2.4 2.4 0 0 0 2.1 5v7a2.4 2.4 0 0 0 2.4 2.4h7a2.4 2.4 0 0 0 2.4-2.4V5a2.4 2.4 0 0 0-2.4-2.4Z"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.1}
        strokeWidth={1.2}
        d="m5.6 8.502 2 2.4 3.2-4"
      />
    </svg>
  );
};
