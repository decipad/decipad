import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const CheckboxUnselected = ({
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
        d="M11.5 2.6h-7A2.4 2.4 0 0 0 2.1 5v7a2.4 2.4 0 0 0 2.4 2.4h7a2.4 2.4 0 0 0 2.4-2.4V5a2.4 2.4 0 0 0-2.4-2.4Z"
      />
      <path
        fill="currentColor"
        d="M6.061 8.117a.6.6 0 0 0-.921.769l.921-.769m1.54 2.785-.461.384a.6.6 0 0 0 .929-.01l-.469-.374m3.668-3.626a.6.6 0 1 0-.937-.75l.937.75m-6.13 1.61 2 2.4.922-.769-2-2.4-.921.769m2.93 2.39 3.2-4-.937-.75-3.2 4 .937.75"
      />
    </svg>
  );
};
