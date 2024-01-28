import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const LeftArrow = ({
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
      <path stroke="currentColor" d="M14.75 8.5h-8.5" />
      <path
        fill="currentColor"
        d="m1.674 8.076 3.552-3.552a.6.6 0 0 1 1.024.425v7.103a.6.6 0 0 1-1.024.424L1.674 8.924a.6.6 0 0 1 0-.848"
      />
    </svg>
  );
};
