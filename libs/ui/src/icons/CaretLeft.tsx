import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CaretLeft = ({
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
        fill="currentColor"
        d="M6.928 7.808 8.15 6.83c.832-.666 1.248-1 1.598-1a1 1 0 0 1 .782.377c.219.273.219.806.219 1.872v1.578c0 1.139 0 1.707-.23 1.985a1 1 0 0 1-.812.362c-.36-.015-.782-.396-1.628-1.157L6.87 9.759c-.386-.347-.579-.521-.645-.723a.8.8 0 0 1 .016-.544c.078-.198.28-.36.686-.684"
      />
    </svg>
  );
};
