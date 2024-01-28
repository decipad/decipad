import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Hide = ({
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
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.034}
        d="M4.552 11.444C3.422 10.34 3 8.908 3 8.5c0-.69 1.207-4.31 5-4.31 1.238 0 2.2.385 2.935.929m1.634 2.002c.303.62.43 1.155.43 1.379 0 .69-1.206 4.31-4.999 4.31-.504 0-.963-.064-1.38-.176L12.57 7.12M13 3.5l-10 10"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.034}
        d="M6.903 9.597a1.552 1.552 0 0 1 2.194-2.194"
      />
    </svg>
  );
};
