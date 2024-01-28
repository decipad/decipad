import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Heading2 = ({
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
      <g fill="currentColor" clipPath="url(#Heading2_svg__a)">
        <path d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8" />
        <path d="M10.559 26.5V14.136h1.497v5.506h6.592v-5.506h1.497V26.5h-1.497v-5.53h-6.592v5.53h-1.497m12.366 0v-1.087l4.081-4.467c.48-.523.874-.978 1.183-1.364.31-.39.54-.757.689-1.099.153-.346.23-.708.23-1.087 0-.434-.106-.81-.315-1.129a2.037 2.037 0 0 0-.845-.736 2.74 2.74 0 0 0-1.207-.26c-.475 0-.89.099-1.244.296-.35.193-.622.465-.815.815-.19.35-.284.76-.284 1.232h-1.424c0-.725.167-1.36.5-1.908a3.481 3.481 0 0 1 1.365-1.28c.58-.306 1.23-.459 1.95-.459.724 0 1.366.153 1.926.46.56.305.998.718 1.316 1.237.318.519.477 1.096.477 1.732 0 .455-.083.9-.248 1.334-.16.431-.443.912-.845 1.443-.398.528-.952 1.172-1.66 1.932l-2.777 2.97v.097h5.747V26.5h-7.8" />
      </g>
      <defs>
        <clipPath id="Heading2_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
