import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Scale = ({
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
        d="M10.276 7.38c0 .913.74 1.654 1.655 1.654h.414c.914 0 1.655-.74 1.655-1.655v-.058c0-.234-.05-.466-.146-.68l-1.716-3.813-1.716 3.814a1.657 1.657 0 0 0-.146.679v.058M2 7.38c0 .913.741 1.654 1.655 1.654h.414c.914 0 1.655-.74 1.655-1.655v-.058c0-.234-.05-.466-.146-.68L3.862 2.829 2.146 6.642A1.655 1.655 0 0 0 2 7.32v.058M5.31 13.586c0-.914.741-1.655 1.656-1.655h2.068c.915 0 1.656.741 1.656 1.655V14H5.31v-.414"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M8 11.931V2.828m0 0V2m0 .828H2m6 0h6m-1.862 0 1.716 3.814c.096.213.146.445.146.679v.058c0 .914-.741 1.655-1.655 1.655h-.414a1.655 1.655 0 0 1-1.655-1.655v-.058c0-.234.05-.466.146-.68l1.716-3.813m-8.276 0 1.716 3.814c.096.213.146.445.146.679v.058c0 .914-.74 1.655-1.655 1.655h-.414A1.655 1.655 0 0 1 2 7.38v-.058c0-.234.05-.466.146-.68l1.716-3.813ZM10.69 14v-.414c0-.914-.741-1.655-1.656-1.655H6.966c-.915 0-1.656.741-1.656 1.655V14h5.38"
      />
    </svg>
  );
};
