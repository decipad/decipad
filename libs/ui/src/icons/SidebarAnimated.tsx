import type { SVGProps } from 'react';

const SidebarAnimated = (
  props: SVGProps<SVGSVGElement> & { isOpen: boolean }
) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="2" y="2" width="12" height="12" rx="2" />
      <line x1="9" y1="2" x2="9" y2="14" />
      <rect
        x="10"
        y="2"
        width={props.isOpen ? '4' : '0'}
        height="12"
        fill="currentColor"
        rx="2"
        ry="2"
        opacity="0.8"
        className="sidebar-fill"
        style={{
          transform: `translateX(${props.isOpen ? '0' : '4px'})`,
          transition: 'transform 0.3s ease, width 0.3s ease',
        }}
      />
    </svg>
  );
};

export default SidebarAnimated;
