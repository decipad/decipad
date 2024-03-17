import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Discord = ({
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
        stroke="currentColor"
        strokeWidth={1.2}
        d="m12.307 4.322-.096-.135-.152-.066a9.982 9.982 0 0 0-2.414-.713l-.405-.066-.208.354c-.041.069-.084.146-.126.225a9.44 9.44 0 0 0-1.813 0 6.092 6.092 0 0 0-.128-.227l-.21-.352-.403.066a9.95 9.95 0 0 0-2.416.715l-.153.067-.096.136C2.163 6.49 1.742 8.623 1.95 10.72l.027.273.225.158a9.905 9.905 0 0 0 2.96 1.425l.392.115.25-.324c.214-.276.408-.568.58-.875a7.314 7.314 0 0 0 3.232.003c.17.305.363.597.578.874l.25.322.393-.114a9.887 9.887 0 0 0 2.961-1.426l.225-.158.027-.273c.245-2.43-.422-4.544-1.743-6.397ZM6.562 8.387v.01c0 .29-.208.457-.39.457-.174 0-.388-.17-.388-.457 0-.292.208-.458.389-.458.189 0 .393.173.389.448Zm3.654 0v.01c0 .291-.208.457-.389.457-.175 0-.389-.17-.389-.457 0-.292.209-.458.39-.458.188 0 .393.173.388.448Z"
      />
    </svg>
  );
};
