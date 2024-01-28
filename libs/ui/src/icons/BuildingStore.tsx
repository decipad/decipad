import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const BuildingStore = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 25"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        d="M6.75 19.75h10.5a2 2 0 0 0 2-2V8.683a2 2 0 0 0-.179-.827l-.538-1.184a2 2 0 0 0-1.82-1.172H7.287a2 2 0 0 0-1.82 1.172L4.93 7.856a2 2 0 0 0-.18.827v9.067a2 2 0 0 0 2 2Z"
      />
      <path
        stroke="currentColor"
        d="M9.5 8.25c0 1.243-1 2.5-2.5 2.5s-2.25-1.257-2.25-2.5M19.25 8.25c0 1.243-.75 2.5-2.25 2.5s-2.5-1.257-2.5-2.5M14.5 8.25c0 1.243-1 2.5-2.5 2.5s-2.5-1.257-2.5-2.5M9.75 16.25a2 2 0 0 1 2-2h.5a2 2 0 0 1 2 2v3.5h-4.5v-3.5Z"
      />
    </svg>
  );
};
