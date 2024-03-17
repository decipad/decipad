import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const FolderOpen = ({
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
        d="M10.667 8H3.556l1.777 4h7.556l-2.222-4"
      />
      <path
        fill="currentColor"
        d="M12.833 12.167v.5a.5.5 0 0 0 .5-.5h-.5M6.667 3.833l.415-.277a.5.5 0 0 0-.415-.223v.5Zm1.135 1.703.416-.277-.416.277m3.031 2.297.454-.21a.5.5 0 0 0-.454-.29v.5m-7.666 0v-.5a.5.5 0 0 0-.454.71l.454-.21m1.642 3.559-.454.21zM3.333 6.167a.5.5 0 0 0 1 0h-1m9.5 5.5H6.02v1h6.813v-1ZM4.5 4.333h2.167v-1H4.5v1Zm1.75-.222 1.136 1.703.832-.555-1.136-1.703-.832.555m2.107 2.222h3.81v-1h-3.81v1m4.93 5.624-2-4.333-.908.419 2 4.333.908-.419m-2.454-4.624H3.167v1h7.666v-1m-8.12.71 1.642 3.559.908-.42L3.62 7.624l-.907.419Zm.62-3.543v1.667h1V4.5h-1m9 2v5.667h1V6.5h-1Zm-.167-.167c.093 0 .167.075.167.167h1c0-.644-.522-1.167-1.167-1.167v1m-7.666-3c-.644 0-1.167.523-1.167 1.167h1c0-.092.075-.167.167-.167v-1m2.886 2.48c.216.325.58.52.97.52v-1a.167.167 0 0 1-.138-.074l-.832.555M6.02 11.668a.833.833 0 0 1-.757-.485l-.908.42c.3.649.95 1.065 1.665 1.065v-1"
      />
    </svg>
  );
};
