import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ThumbnailNotebooksDark = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 40"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <rect width={40} height={40} fill="#29283A" rx={8} />
      <path
        fill="#1B1A28"
        d="m27.139 28.996 2.432-9.078a1.79 1.79 0 0 0-1.266-2.193l-4.322-1.158-6.03 3.481-1.622 6.052a1.79 1.79 0 0 0 1.266 2.193l7.35 1.97a1.79 1.79 0 0 0 2.192-1.267"
      />
      <path
        stroke="#9B9AAC"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="m23.983 16.567 4.322 1.158a1.79 1.79 0 0 1 1.266 2.193l-2.432 9.078a1.79 1.79 0 0 1-2.193 1.266l-7.349-1.97a1.79 1.79 0 0 1-1.266-2.192l1.622-6.052m6.03-3.481-.811 3.026a1.79 1.79 0 0 1-2.193 1.266l-3.026-.81m6.03-3.482-6.03 3.481"
      />
      <path
        fill="#29283A"
        d="m12.124 24.933-1.852-11.414a2.202 2.202 0 0 1 1.822-2.527l5.435-.882 6.949 5.009 1.234 7.61a2.202 2.202 0 0 1-1.82 2.526l-9.24 1.5a2.202 2.202 0 0 1-2.528-1.822"
      />
      <path
        stroke="#9B9AAC"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="m17.529 10.11-5.435.882a2.202 2.202 0 0 0-1.822 2.527l1.852 11.414a2.202 2.202 0 0 0 2.527 1.821l9.24-1.5a2.202 2.202 0 0 0 1.821-2.526l-1.234-7.61m-6.95-5.008.618 3.805a2.202 2.202 0 0 0 2.527 1.821l3.805-.617m-6.95-5.009 6.95 5.009M15.121 22.773l7.066-1.147M14.592 19.512l2.717-.441"
      />
    </svg>
  );
};
