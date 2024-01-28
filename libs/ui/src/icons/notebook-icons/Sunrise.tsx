import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Sunrise = ({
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
        d="M9.25 16.75 8.563 16a4.25 4.25 0 1 1 6.875 0l-.688.75M4.74 16.75h14.51M6.74 19.75h10.51M12 5.25v.5M15.625 6.221l-.25.433M18.279 8.875l-.433.25M19.25 12.5h-.5M5.25 12.5h-.5M6.154 9.125l-.433-.25M8.625 6.654l-.25-.433"
      />
    </svg>
  );
};
