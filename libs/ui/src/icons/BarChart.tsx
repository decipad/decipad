import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const BarChart = ({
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
        d="M3.8 5.5h-.6c-.663 0-1.2.418-1.2.933v5.134c0 .515.537.933 1.2.933h.6c.663 0 1.2-.418 1.2-.933V6.433c0-.515-.537-.933-1.2-.933M8.4 2.5h-.6c-.663 0-1.2.39-1.2.87v8.26c0 .48.537.87 1.2.87h.6c.662 0 1.2-.39 1.2-.87V3.37c0-.48-.538-.87-1.2-.87"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M2 14.5h12M12.8 5.5h-.6c-.663 0-1.2.418-1.2.933v5.134c0 .515.537.933 1.2.933h.6c.663 0 1.2-.418 1.2-.933V6.433c0-.515-.537-.933-1.2-.933"
      />
    </svg>
  );
};
