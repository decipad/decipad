import type { SVGProps } from 'react';
import { memo } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const Settings2 = ({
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
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="m2.721 10.452.911.143a1.327 1.327 0 0 1 1.103 1.415l-.067.94a.671.671 0 0 0 .368.652l.674.332c.242.119.53.074.728-.112l.677-.64c.5-.472 1.27-.472 1.77 0l.676.64c.198.187.486.23.728.112l.675-.333a.668.668 0 0 0 .367-.65l-.067-.941c-.05-.694.43-1.31 1.103-1.415l.911-.143a.66.66 0 0 0 .54-.513l.165-.745a.675.675 0 0 0-.267-.7l-.76-.533a1.352 1.352 0 0 1-.394-1.765l.459-.817a.682.682 0 0 0-.056-.75l-.466-.599a.646.646 0 0 0-.703-.222l-.881.276a1.297 1.297 0 0 1-1.595-.785l-.338-.876A.655.655 0 0 0 8.372 2l-.747.002c-.269 0-.51.17-.608.427l-.329.865a1.296 1.296 0 0 1-1.598.79l-.917-.287a.646.646 0 0 0-.705.223l-.463.6a.681.681 0 0 0-.051.752l.47.82c.345.604.176 1.379-.388 1.774l-.752.527a.676.676 0 0 0-.267.7l.166.746c.059.268.273.472.538.513"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
        d="M9.06 6.94A1.5 1.5 0 1 1 6.94 9.06 1.5 1.5 0 0 1 9.06 6.94"
      />
    </svg>
  );
};
