import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Beach = ({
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
        d="M12 15.25c-6 0-7.25 4.5-7.25 4.5h14.5S18 15.25 12 15.25ZM12 16.75V10.5M12 5.25c-2.761 0-5.25 2.489-5.25 5.25 0 0 1-1.25 2.625-1.25S12 10.5 12 10.5s1-1.25 2.625-1.25 2.625 1.25 2.625 1.25c0-2.761-2.489-5.25-5.25-5.25Z"
      />
    </svg>
  );
};
