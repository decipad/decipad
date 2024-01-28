import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const DeciBoxesFilled = ({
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
        fill="currentColor"
        d="M2.181 11.41h8.73a2.182 2.182 0 0 0 2.18-2.18V2.68A2.182 2.182 0 0 1 15.274.5h6.546A2.181 2.181 0 0 1 24 2.681V9.23a2.18 2.18 0 0 1-2.181 2.18h-6.546a2.181 2.181 0 0 0-2.181 2.182v8.73a2.182 2.182 0 0 1-2.181 2.18H2.18A2.181 2.181 0 0 1 0 22.323v-8.73a2.182 2.182 0 0 1 2.181-2.181"
      />
    </svg>
  );
};
