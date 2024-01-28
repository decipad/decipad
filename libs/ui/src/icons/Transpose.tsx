import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Transpose = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 15 14"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path fill="currentColor" d="M8 12.5h1.47A3.53 3.53 0 0 0 13 8.97V7.5" />
      <path
        stroke="currentColor"
        d="M8 12.5h1.47A3.53 3.53 0 0 0 13 8.97V7.5"
      />
      <path fill="currentColor" d="m7.8 11.5-1 1 1 1" />
      <path stroke="currentColor" d="m7.8 11.5-1 1 1 1" />
      <path fill="currentColor" d="m14 7.2-1-1-1 1" />
      <path stroke="currentColor" d="m14 7.2-1-1-1 1" />
      <path
        fill="currentColor"
        stroke="currentColor"
        d="M6.414 3.5h5.172c.229 0 .414-.244.414-.545v-1.91c0-.3-.185-.545-.414-.545H6.414C6.185.5 6 .744 6 1.045v1.91c0 .3.185.545.414.545ZM1 5.914v5.172c0 .229.244.414.545.414h1.91c.3 0 .545-.185.545-.414V5.914c0-.229-.244-.414-.545-.414h-1.91c-.3 0-.545.185-.545.414Z"
      />
    </svg>
  );
};
