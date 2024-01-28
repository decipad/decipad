import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Blockquote = ({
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
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 8c0 .736-.597 1.333-1.333 1.333H4.5A1.333 1.333 0 0 1 3.167 8V6.542a2 2 0 0 1 .643-1.47l1.523-1.405v2h.833C6.904 5.667 7.5 6.264 7.5 7v1"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12.833 12c0 .736-.597 1.333-1.333 1.333H9.833A1.333 1.333 0 0 1 8.5 12v-1.458a2 2 0 0 1 .643-1.47l1.524-1.405v2h.833c.736 0 1.333.597 1.333 1.333v1"
      />
    </svg>
  );
};
