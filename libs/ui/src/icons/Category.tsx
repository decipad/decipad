import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Category = ({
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
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 4.955v1.09C3 6.85 3.651 7.5 4.455 7.5h1.09C6.35 7.5 7 6.849 7 6.045v-1.09C7 4.15 6.349 3.5 5.545 3.5h-1.09C3.65 3.5 3 4.151 3 4.955M9 4.955v1.09C9 6.85 9.651 7.5 10.454 7.5h1.092C12.349 7.5 13 6.849 13 6.045v-1.09c0-.804-.651-1.455-1.454-1.455h-1.091C9.65 3.5 9 4.151 9 4.955M3 10.955v1.09c0 .804.651 1.455 1.455 1.455h1.09C6.35 13.5 7 12.849 7 12.046v-1.091C7 10.15 6.349 9.5 5.545 9.5h-1.09C3.65 9.5 3 10.151 3 10.954M9 10.955v1.09c0 .804.651 1.455 1.454 1.455h1.092c.803 0 1.454-.651 1.454-1.454v-1.091c0-.804-.651-1.455-1.454-1.455h-1.091C9.65 9.5 9 10.151 9 10.954"
      />
    </svg>
  );
};
