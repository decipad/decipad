import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Plot = ({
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
      <path stroke="currentColor" d="M1 14.345h14" />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M2.354 9.558v4.607c0 .1.081.18.181.18h3.252c.1 0 .18-.08.18-.18V9.558c0-.1-.08-.18-.18-.18H2.535c-.1 0-.18.08-.18.18ZM9.58 6.397v7.767c0 .1-.08.181-.18.181H6.148a.18.18 0 0 1-.18-.18V6.396c0-.1.08-.18.18-.18H9.4c.1 0 .18.08.18.18Z"
      />
      <path
        stroke="currentColor"
        d="M13.646 3.236v10.929c0 .1-.081.18-.181.18H9.762a.18.18 0 0 1-.181-.18V3.235c0-.1.08-.18.18-.18h3.704c.1 0 .18.08.18.18Z"
      />
    </svg>
  );
};
