import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const LockIcon = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M5.167 7v-.105c0-1.04-.063-2.2.664-2.946.415-.424 1.086-.782 2.17-.782 1.083 0 1.754.358 2.168.782.727.745.665 1.905.665 2.946V7"
      />
      <path
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="M3.833 7.833c0-.368.298-.666.667-.666h7c.368 0 .666.298.666.666V11.5c0 .736-.597 1.333-1.333 1.333H5.166A1.333 1.333 0 0 1 3.833 11.5V7.833"
      />
    </svg>
  );
};
export default LockIcon;
