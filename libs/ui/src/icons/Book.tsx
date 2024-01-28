import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Book = ({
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
        strokeWidth={1.2}
        d="M12.833 4.333a.667.667 0 0 0-.666-.666H9.333C8.597 3.667 8 4.264 8 5v8.333l.552-.552c.5-.5 1.179-.78 1.886-.78h1.729a.667.667 0 0 0 .666-.668v-7M3.167 4.333c0-.368.298-.666.666-.666h2.834C7.403 3.667 8 4.264 8 5v8.333l-.552-.552c-.5-.5-1.179-.78-1.886-.78H3.833a.667.667 0 0 1-.667-.668v-7"
      />
    </svg>
  );
};
