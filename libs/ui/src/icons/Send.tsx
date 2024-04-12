import type { SVGProps } from 'react';

export const Send = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      role="img"
      {...props}
    >
      <title>Send</title>
      <path
        fill="currentColor"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M3.275 4.64c-.415-.859.494-1.755 1.347-1.329l7.59 3.795a1 1 0 0 1 0 1.788l-7.59 3.795c-.853.426-1.762-.47-1.347-1.33l1.412-2.924a1 1 0 0 0 0-.87L3.275 4.64"
      />
    </svg>
  );
};
