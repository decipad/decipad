import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const DocsIcon = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeWidth={1.2}
        d="M4.198 2.8h8.387c.145 0 .262.117.262.262v9.87a.262.262 0 0 1-.262.262h-8.4c-.83 0-1.385-.693-1.385-1.386v-7.61c0-.772.626-1.398 1.398-1.398Z"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeWidth={1.2}
        d="M4.457 10.075h8.39v2.769a.35.35 0 0 1-.35.35h-7.95c-.874.045-1.747-.359-1.747-1.468 0-1.108.692-1.65 1.657-1.65Z"
      />
    </svg>
  );
};
export default DocsIcon;
