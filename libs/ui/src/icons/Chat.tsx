import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Chat = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        fillOpacity={0.1}
        fillRule="evenodd"
        d="M4.695 3.7h6.61a2 2 0 0 1 2 2v3.427a2 2 0 0 1-2 2h-.475v.723c0 .871-1.038 1.326-1.679.735l-1.04-.96a.988.988 0 0 1-.296-.498h-3.12a2 2 0 0 1-2-2V5.7a2 2 0 0 1 2-2"
        clipRule="evenodd"
      />
      <path
        fill="currentColor"
        d="M10.83 11.127v-.6h-.6v.6h.6M9.15 12.584l.407-.44-.407.44m-1.04-.96.407-.44-.407.44m-.296-.497.583-.14-.111-.46h-.472v.6m3.49-8.027h-6.61v1.2h6.61V3.1m2.6 2.6a2.6 2.6 0 0 0-2.6-2.6v1.2a1.4 1.4 0 0 1 1.4 1.4h1.2m0 3.427V5.7h-1.2v3.427h1.2m-2.6 2.6a2.6 2.6 0 0 0 2.6-2.6h-1.2a1.4 1.4 0 0 1-1.4 1.4v1.2m-.475 0h.476v-1.2h-.476v1.2m-.6-.6v.723h1.2v-.723h-1.2m0 .723a.4.4 0 0 1-.672.294l-.813.881c1.024.946 2.685.22 2.685-1.175h-1.2m-.672.294-1.04-.96-.814.881 1.04.96.814-.881m-1.04-.96a.39.39 0 0 1-.12-.198l-1.167.282c.071.294.228.571.473.797l.814-.882m-3.823.543h3.12v-1.2h-3.12v1.2m-2.6-2.6a2.6 2.6 0 0 0 2.6 2.6v-1.2a1.4 1.4 0 0 1-1.4-1.4h-1.2m0-3.427v3.427h1.2V5.7h-1.2m2.6-2.6a2.6 2.6 0 0 0-2.6 2.6h1.2a1.4 1.4 0 0 1 1.4-1.4V3.1"
      />
    </svg>
  );
};
