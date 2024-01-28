import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Chart = ({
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
      <g clipPath="url(#Chart_svg__a)">
        <path
          fill="currentColor"
          fillOpacity={0.2}
          d="M0 10.1c0-3.36 0-5.04.654-6.324a6 6 0 0 1 2.622-2.622C4.56.5 6.24.5 9.6.5h20.8c3.36 0 5.04 0 6.324.654a6 6 0 0 1 2.622 2.622C40 5.06 40 6.74 40 10.1v20.8c0 3.36 0 5.04-.654 6.324a6 6 0 0 1-2.622 2.622c-1.283.654-2.964.654-6.324.654H9.6c-3.36 0-5.04 0-6.324-.654a6 6 0 0 1-2.622-2.622C0 35.94 0 34.26 0 30.9V10.1Z"
        />
        <path stroke="currentColor" d="M10.375 28.537h19.25" />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M12.238 21.955v6.334c0 .137.111.248.248.248h4.471a.248.248 0 0 0 .249-.248v-6.334a.248.248 0 0 0-.249-.248h-4.47a.248.248 0 0 0-.249.248Z"
        />
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M22.173 17.608v10.68a.248.248 0 0 1-.248.25h-4.471a.248.248 0 0 1-.248-.25v-10.68c0-.137.11-.248.248-.248h4.47c.138 0 .25.111.25.248Z"
        />
        <path
          fill="#fff"
          stroke="currentColor"
          d="M27.762 13.261V28.29a.248.248 0 0 1-.248.248h-5.092a.248.248 0 0 1-.249-.248V13.26c0-.137.112-.248.249-.248h5.092c.137 0 .248.11.248.248Z"
        />
      </g>
      <defs>
        <clipPath id="Chart_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
