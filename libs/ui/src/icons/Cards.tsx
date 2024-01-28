import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Cards = ({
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
        d="m11.66 3.825-3.938-.694A2 2 0 0 0 5.5 4.4h3.516a2 2 0 0 1 2 2v6c0 .49-.175.937-.466 1.284a2.001 2.001 0 0 0 1.691-1.634l1.042-5.909a2 2 0 0 0-1.622-2.317"
      />
      <path
        fill="currentColor"
        d="M5.129 4a2.5 2.5 0 0 1 2.68-1.361l3.939.694a2.5 2.5 0 0 1 2.028 2.896l-1.042 5.91a2.5 2.5 0 0 1-1.833 1.985A2.496 2.496 0 0 1 9 15H5a2.5 2.5 0 0 1-2.5-2.5v-6A2.5 2.5 0 0 1 5 4h.129m6.382 8.549c.117-.17.2-.368.238-.585l1.042-5.908a1.5 1.5 0 0 0-1.217-1.738l-1.984-.35a2.501 2.501 0 0 1 1.926 2.434v6c0 .05-.002.098-.005.147m-2.197-8.63-1.68-.296a1.497 1.497 0 0 0-1.161.279h2.543c.1 0 .2.006.298.017Zm1.174 8.77c.008-.061.012-.125.012-.189v-6A1.5 1.5 0 0 0 9 5H5a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 5 14h4c.417 0 .795-.17 1.067-.446a.498.498 0 0 1 .1-.19c.16-.19.272-.42.321-.674"
      />
    </svg>
  );
};
