import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Package = ({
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
        d="M5.75 9.37 12 12.75M5.75 9.37v7L12 19.75M5.75 9.37l3.125-1.56M12 12.75v7m0-7 3.125-1.69M12 19.75l6.25-3.38v-7M8.875 7.81 12 6.25l6.25 3.12M8.875 7.81l6.25 3.25m3.125-1.69-3.125 1.69"
      />
    </svg>
  );
};
