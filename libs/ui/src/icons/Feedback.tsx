import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Feedback = ({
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
        d="M4.695 4.2h6.61a2 2 0 0 1 2 2v3.427a2 2 0 0 1-2 2h-.475v.723c0 .871-1.038 1.326-1.679.734l-1.04-.96a.988.988 0 0 1-.296-.497h-3.12a2 2 0 0 1-2-2V6.199a2 2 0 0 1 2-2"
      />
      <path
        fill="currentColor"
        d="M10.83 11.627v-.6h-.6v.6h.6m-3.015 0 .583-.14-.111-.46h-.472v.6m3.49-8.027h-6.61v1.2h6.61V3.6m2.6 2.6a2.6 2.6 0 0 0-2.6-2.6v1.2a1.4 1.4 0 0 1 1.4 1.4h1.2m0 3.427V6.2h-1.2v3.427h1.2m-2.6 2.6a2.6 2.6 0 0 0 2.6-2.6h-1.2a1.4 1.4 0 0 1-1.4 1.4v1.2m-.475 0h.476v-1.2h-.476v1.2m-.6-.6v.723h1.2v-.723h-1.2m0 .723a.4.4 0 0 1-.672.293l-.814.882c1.025.946 2.686.22 2.686-1.175h-1.2m-.672.293-1.04-.96-.814.882 1.04.96.814-.882m-1.04-.96a.389.389 0 0 1-.12-.197l-1.167.282c.071.294.228.571.473.797l.814-.882m-3.823.544h3.12v-1.2h-3.12v1.2m-2.6-2.6a2.6 2.6 0 0 0 2.6 2.6v-1.2a1.4 1.4 0 0 1-1.4-1.4h-1.2m0-3.427v3.427h1.2V6.2h-1.2m2.6-2.6a2.6 2.6 0 0 0-2.6 2.6h1.2a1.4 1.4 0 0 1 1.4-1.4V3.6"
      />
    </svg>
  );
};
