import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ThumbnailCodeLight = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 40"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <rect width={40} height={40} fill="#ECF0F6" rx={8} />
      <path
        fill="#119484"
        d="M15.14 27.351h.992v-1.54h-.137c-.873 0-1.37-.377-1.37-1.558v-2.105c0-1.147-.479-1.883-1.78-2.157 1.301-.273 1.78-1.06 1.78-2.207v-2.037c0-1.181.497-1.558 1.353-1.558h.154v-1.54h-.993c-1.506 0-2.55.941-2.55 2.756v2.173c0 .942-.445 1.352-1.49 1.558v1.711c1.045.206 1.49.633 1.49 1.558v2.173c0 1.849 1.044 2.773 2.55 2.773M24.86 12.649h-.993v1.54h.137c.873 0 1.37.377 1.37 1.558v2.105c0 1.147.479 1.883 1.78 2.157-1.301.273-1.78 1.06-1.78 2.207v2.037c0 1.181-.497 1.558-1.353 1.558h-.154v1.54h.993c1.506 0 2.55-.941 2.55-2.755v-2.174c0-.942.445-1.352 1.49-1.558v-1.711c-1.044-.206-1.49-.633-1.49-1.558v-2.173c0-1.849-1.044-2.773-2.55-2.773"
      />
    </svg>
  );
};
