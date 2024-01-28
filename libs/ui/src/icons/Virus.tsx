import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Virus = ({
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
        d="M16.25 12.5a4.25 4.25 0 1 1-8.5 0 4.25 4.25 0 0 1 8.5 0ZM10.75 5.25h2.5M10.75 19.75h2.5M12 5.5v2.25M12 17.25v2.25M16.243 6.49l1.767 1.767M5.99 16.743l1.767 1.768M16.95 7.55l-1.591 1.591M8.641 15.859l-1.59 1.59M19.25 11.25v2.5M4.75 11.25v2.5M19 12.5h-2.25M7.25 12.5H5M18.01 16.743l-1.767 1.768M7.757 6.49 5.99 8.256M16.95 17.45l-1.591-1.591M8.641 9.141l-1.59-1.59"
      />
    </svg>
  );
};
