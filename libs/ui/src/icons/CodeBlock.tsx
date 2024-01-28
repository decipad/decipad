import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CodeBlock = ({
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
      <g clipPath="url(#CodeBlock_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M0 10.1c0-3.36 0-5.04.654-6.324a6 6 0 0 1 2.622-2.622C4.56.5 6.24.5 9.6.5h20.8c3.36 0 5.04 0 6.324.654a6 6 0 0 1 2.622 2.622C40 5.06 40 6.74 40 10.1v20.8c0 3.36 0 5.04-.654 6.324a6 6 0 0 1-2.622 2.622c-1.283.654-2.964.654-6.324.654H9.6c-3.36 0-5.04 0-6.324-.654a6 6 0 0 1-2.622-2.622C0 35.94 0 34.26 0 30.9V10.1Z"
        />
        <path
          fill="#fff"
          stroke="currentColor"
          d="M28 12.15H12a3.35 3.35 0 0 0-3.35 3.35v10c0 1.85 1.5 3.35 3.35 3.35h16c1.85 0 3.35-1.5 3.35-3.35v-10c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path stroke="currentColor" d="m13 20.5 2 2-2 2" />
      </g>
      <defs>
        <clipPath id="CodeBlock_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
