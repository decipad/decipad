import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const DeciBoxes = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 15 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        d="M9.546.5h3.409C14.084.5 15 1.416 15 2.545v3.41C15 7.085 14.084 8 12.954 8H9.547c-.304 0-.682.378-.682.682v4.772c0 1.13-.916 2.046-2.046 2.046H2.045A2.045 2.045 0 0 1 0 13.454V8.683c0-1.13.916-2.046 2.045-2.046h4.773c.304 0 .682-.378.682-.681v-3.41C7.5 1.415 8.416.5 9.546.5m3.409 1.364c.376 0 .681.305.681.681v3.41a.682.682 0 0 1-.681.681h-3.41a.682.682 0 0 1-.681-.681v-3.41c0-.376.305-.681.681-.681h3.41M6.818 8c.377 0 .682.305.682.682v4.772a.682.682 0 0 1-.682.682H2.045a.682.682 0 0 1-.681-.681V8.682c0-.377.305-.682.681-.682h4.773Z"
      />
    </svg>
  );
};
