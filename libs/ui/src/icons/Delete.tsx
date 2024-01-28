import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Delete = ({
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
        d="m3.5 4.859.721 8.29a1.714 1.714 0 0 0 1.708 1.566h4.142c.889 0 1.63-.68 1.707-1.566l.721-8.29"
      />
      <path
        stroke="currentColor"
        d="m3.5 4.859.721 8.29a1.714 1.714 0 0 0 1.708 1.566h4.142c.889 0 1.63-.68 1.707-1.566l.721-8.29M6.072 4.645v-.643c0-.947.767-1.714 1.714-1.714h.428c.947 0 1.714.767 1.714 1.714v.643M2.001 4.859H14"
      />
    </svg>
  );
};
