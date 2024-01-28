import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Play = ({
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
        d="m9.906 10.331-2.879 2.032c-.979.691-1.468 1.037-1.876 1.02a1.2 1.2 0 0 1-.902-.467C4 12.592 4 11.993 4 10.795V6.477c0-1.274 0-1.911.261-2.24a1.2 1.2 0 0 1 .937-.452c.42 0 .919.396 1.916 1.188l2.879 2.286c.68.54 1.021.811 1.136 1.134a1.2 1.2 0 0 1-.024.87c-.134.316-.489.567-1.199 1.068"
      />
    </svg>
  );
};
