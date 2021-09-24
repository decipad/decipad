import { cssVar } from '../../primitives';

export const DataType = (): ReturnType<React.FC> => (
  <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 16.5V13a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H13a1 1 0 0 1-1-1ZM3 17.64v-5.8a.2.2 0 0 1 .3-.18l4.9 2.68a.2.2 0 0 1 .01.34l-4.9 3.12a.2.2 0 0 1-.31-.16Z"
      fill={cssVar('offColor')}
      stroke={cssVar('weakTextColor')}
      stroke-width="1.3"
    />
    <circle
      cx="5.5"
      cy="5.5"
      r="2.85"
      fill={cssVar('offColor')}
      stroke={cssVar('weakTextColor')}
      stroke-width="1.3"
    />
    <path
      d="M11.5 8.5 18 2m-6.5 0L18 8.5"
      stroke={cssVar('weakTextColor')}
      stroke-width="1.3"
      stroke-linejoin="round"
    />
  </svg>
);
