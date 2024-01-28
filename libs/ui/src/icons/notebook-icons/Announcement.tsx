import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Announcement = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 25"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        d="M18.646 11.084c0 2.615-1.283 5.03-2.521 5.03s-2.52-2.415-2.52-5.03c0-2.616 1.282-5.032 2.52-5.032s2.52 2.416 2.52 5.032Z"
      />
      <path
        stroke="currentColor"
        d="M16.125 16.115s-7.792-1.677-8.708-1.917c-.917-.24-2.063-1.496-2.063-3.114 0-1.62 1.146-2.875 2.063-3.115.916-.24 8.708-1.917 8.708-1.917M7.188 14.438v3.593c0 1.059.82 1.917 1.833 1.917h.458c1.013 0 1.834-.858 1.834-1.917v-2.635"
      />
    </svg>
  );
};
