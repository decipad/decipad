import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Clock = ({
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
        d="M12 19.75a7.25 7.25 0 1 0 0-14.5 7.25 7.25 0 0 0 0 14.5Z"
      />
      <path stroke="currentColor" d="M12 8.5v4l2 2" />
    </svg>
  );
};
