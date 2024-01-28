import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Scale = ({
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
        d="M11.047 6.5h4.406Zm-10 0h4.406Zm7.203 6v-11Zm0-11v-1Zm0 0H1Zm0 0h7.25Zm5 0 2.074 4.609a2 2 0 0 1 .176.82V7a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-.07a2 2 0 0 1 .176-.821zm-10 0 2.074 4.609a2 2 0 0 1 .176.82V7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-.07a2 2 0 0 1 .176-.821zM11.5 15v-.5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v.5z"
      />
      <path
        stroke="currentColor"
        d="M11.047 6.5h4.406m-14.406 0h4.406m2.797 6v-11m0 0v-1m0 1H1m7.25 0h7.25m-2.25 0 2.074 4.609a2 2 0 0 1 .176.82V7a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-.07a2 2 0 0 1 .176-.821zm-10 0 2.074 4.609a2 2 0 0 1 .176.82V7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-.07a2 2 0 0 1 .176-.821zM11.5 15v-.5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v.5z"
      />
    </svg>
  );
};
