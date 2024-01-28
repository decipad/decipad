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
      viewBox="0 0 16 17"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        d="M12.43 7.555c0 1.744-.855 3.355-1.68 3.355S9.07 9.298 9.07 7.554c0-1.743.855-3.354 1.68-3.354s1.68 1.61 1.68 3.354Z"
      />
      <path
        stroke="currentColor"
        d="M10.75 10.91S5.555 9.79 4.944 9.631c-.61-.16-1.375-.997-1.375-2.077 0-1.079.764-1.916 1.375-2.076.611-.16 5.806-1.278 5.806-1.278M4.792 9.792v2.395c0 .706.547 1.278 1.222 1.278h.306c.675 0 1.222-.572 1.222-1.278V10.43"
      />
    </svg>
  );
};
