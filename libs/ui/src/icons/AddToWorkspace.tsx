import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const AddToWorkspace = ({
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
        d="M3.167 5v1c0 .736.597 1.333 1.333 1.333h1c.736 0 1.333-.597 1.333-1.333V5c0-.737-.597-1.333-1.333-1.333h-1c-.736 0-1.333.596-1.333 1.333ZM9.833 5.167h3M11.333 3.667v3M3.167 11v1c0 .736.597 1.333 1.333 1.333h1c.736 0 1.333-.597 1.333-1.333v-1c0-.737-.597-1.334-1.333-1.334h-1c-.736 0-1.333.597-1.333 1.334ZM9.167 11v1c0 .736.597 1.333 1.333 1.333h1c.736 0 1.333-.597 1.333-1.333v-1c0-.737-.597-1.334-1.333-1.334h-1c-.736 0-1.333.597-1.333 1.334Z"
      />
    </svg>
  );
};
