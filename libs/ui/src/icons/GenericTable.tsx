import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const GenericTable = ({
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
        stroke="currentColor"
        d="M28.167 2.917H13.833c-1.867 0-2.8 0-3.513.363-.627.32-1.137.83-1.457 1.457C8.5 5.45 8.5 6.383 8.5 8.25v10.167c0 1.867 0 2.8.363 3.513.32.627.83 1.137 1.457 1.457.713.363 1.646.363 3.513.363h14.334c1.866 0 2.8 0 3.513-.363a3.333 3.333 0 0 0 1.457-1.457c.363-.713.363-1.646.363-3.513V8.25c0-1.867 0-2.8-.363-3.513A3.333 3.333 0 0 0 31.68 3.28c-.713-.363-1.646-.363-3.513-.363Z"
      />
      <path
        stroke="currentColor"
        d="M16.834 2.917V23.75M33.5 13.334h-25M25.166 2.917V23.75"
      />
      <path
        fill="#fff"
        stroke="currentColor"
        d="m27.758 21.043-12.38 6.315a.4.4 0 0 0 .12.751l5.763.919a.4.4 0 0 1 .302.23l2.86 6.353a.4.4 0 0 0 .756-.077l3.151-14.047a.4.4 0 0 0-.572-.444Z"
      />
    </svg>
  );
};
