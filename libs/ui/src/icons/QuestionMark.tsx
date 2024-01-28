import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const QuestionMark = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 10 15"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        d="M1 3.29A4.175 4.175 0 0 1 9.113 4.68c0 2.783-4.175 4.175-4.175 4.175"
      />
      <path
        stroke="currentColor"
        d="M1 3.29A4.175 4.175 0 0 1 9.113 4.68c0 2.783-4.175 4.175-4.175 4.175"
      />
      <path fill="currentColor" d="M5.05 14.423h.012Z" />
      <path stroke="currentColor" d="M5.05 14.423h.012" />
    </svg>
  );
};
