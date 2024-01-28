import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Dropdown = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 41"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        fillOpacity={0.2}
        d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
      />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M28 12.15H12a2.35 2.35 0 0 0-2.35 2.35v2A2.35 2.35 0 0 0 12 18.85h16a2.35 2.35 0 0 0 2.35-2.35v-2A2.35 2.35 0 0 0 28 12.15Z"
      />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M22.65 12.15H28a2.35 2.35 0 0 1 2.35 2.35v2A2.35 2.35 0 0 1 28 18.85h-5.35v-6.7Z"
      />
      <path
        fill="currentColor"
        d="M19.5 15h-6a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1M28.35 23.5h-16.7a.65.65 0 1 0 0 1.3h16.7a.65.65 0 1 0 0-1.3M28.35 28.8h-16.7a.65.65 0 0 0 0 1.3h16.7a.65.65 0 1 0 0-1.3M25.5 16l.859-.859a.2.2 0 0 1 .282 0L27.5 16"
      />
      <path
        stroke="currentColor"
        d="m25.5 16 .859-.859a.2.2 0 0 1 .282 0L27.5 16"
      />
    </svg>
  );
};
