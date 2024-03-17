import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Globe = ({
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
        d="M6 2 3 4.5 4 7h1l1-1 2-.5L9 5l1-1.5v-1zM11 9l1.5 1 1 .5-.5 1-1 1-1 1-2.5.5v-1L8 12l-1-1 .5-1.5.5-1h1.5z"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.388 10.65 9.994 8.562a.45.45 0 0 0-.194-.068L8.37 8.3a.488.488 0 0 0-.519.294l-.856 1.918a.5.5 0 0 0 .087.544l1.175 1.269a.512.512 0 0 1 .125.437L8.138 14M4.062 3.475 3.5 4.8a.5.5 0 0 0-.006.369l.718 1.912a.494.494 0 0 0 .363.32l1.337.287a.487.487 0 0 1 .344.268l.238.494a.513.513 0 0 0 .45.281h.843"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m9.531 2.194.582 1.05a.506.506 0 0 1-.1.612L8.33 5.376a.45.45 0 0 1-.093.068l-.77.425a.538.538 0 0 1-.237.062H5.894a.506.506 0 0 0-.463.307l-.518 1.23"
      />
    </svg>
  );
};
