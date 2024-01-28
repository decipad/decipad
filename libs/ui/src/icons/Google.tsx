import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Google = ({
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
      <g clipPath="url(#Google_svg__a)">
        <path
          fill="#4285F4"
          d="M12 10.318v4.647h6.458c-.283 1.495-1.134 2.76-2.41 3.611l3.894 3.022c2.269-2.094 3.578-5.17 3.578-8.825 0-.851-.076-1.67-.218-2.455H12"
        />
        <path
          fill="#34A853"
          d="m5.275 14.784-.878.673-3.11 2.421C3.262 21.795 7.31 24.5 12 24.5c3.24 0 5.956-1.069 7.942-2.902l-3.895-3.021c-1.07.72-2.433 1.156-4.047 1.156-3.12 0-5.771-2.105-6.72-4.942l-.005-.007"
        />
        <path
          fill="#FBBC05"
          d="M1.287 7.122A11.852 11.852 0 0 0 0 12.5c0 1.942.47 3.764 1.287 5.378 0 .01 3.993-3.098 3.993-3.098a7.19 7.19 0 0 1-.382-2.28c0-.797.142-1.56.382-2.28L1.287 7.122"
        />
        <path
          fill="#EA4335"
          d="M12 5.278c1.767 0 3.338.611 4.593 1.79l3.436-3.437C17.945 1.689 15.24.5 12 .5 7.31.5 3.262 3.195 1.287 7.122L5.28 10.22c.95-2.836 3.6-4.942 6.72-4.942"
        />
      </g>
      <defs>
        <clipPath id="Google_svg__a">
          <path fill="#fff" d="M0 .5h24v24H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
