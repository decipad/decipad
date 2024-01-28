import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Education = ({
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
      <path stroke="currentColor" d="M4.75 10.5 12 6.25l7.25 4.25L12 14.75z" />
      <path
        stroke="currentColor"
        d="M12.5 10.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0ZM6.75 12v4.75s1.25 2 5.25 2 5.25-2 5.25-2V12"
      />
    </svg>
  );
};
