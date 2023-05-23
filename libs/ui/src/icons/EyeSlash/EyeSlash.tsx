import { cssVar } from '../../primitives';

export const EyeSlash = (): ReturnType<React.FC> => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4.55171 10.9437C3.42213 9.84077 3 8.40774 3 7.99988C3 7.31024 4.20689 3.68958 7.99996 3.68958C9.23767 3.68958 10.2 4.0751 10.935 4.61852M12.5687 6.62059C12.8721 7.2403 12.9999 7.7754 12.9999 7.99988C12.9999 8.68953 11.793 12.3102 7.99996 12.3102C7.49555 12.3102 7.03686 12.2462 6.62066 12.1335L12.5687 6.62059Z"
      stroke={cssVar('weakTextColor')}
      strokeWidth="1.03447"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.9999 3L3 12.9999"
      stroke={cssVar('weakTextColor')}
      strokeWidth="1.03447"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.90272 9.0972C6.29675 8.49121 6.29675 7.50873 6.90272 6.90274C7.50872 6.29674 8.49119 6.29674 9.09719 6.90274"
      stroke={cssVar('weakTextColor')}
      strokeWidth="1.03447"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
