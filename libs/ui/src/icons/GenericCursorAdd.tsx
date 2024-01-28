import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const GenericCursorAdd = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 41"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path stroke="currentColor" d="M23 11.5v8M19 15.5h8" />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="m17.258 19.043-12.38 6.315a.4.4 0 0 0 .12.751l5.763.919a.4.4 0 0 1 .302.23l2.86 6.353a.4.4 0 0 0 .756-.077l3.151-14.047a.4.4 0 0 0-.572-.444Z"
      />
    </svg>
  );
};
