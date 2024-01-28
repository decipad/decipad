import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Sun = ({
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
        d="M8 12.25a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5ZM8 2.75V1.5M3.932 4.431l-.881-.881M2.25 8.5H1M3.932 12.568l-.881.882M8 14.25v1.25M12.068 12.568l.882.882M13.75 8.5H15M12.068 4.431l.882-.881"
      />
    </svg>
  );
};
