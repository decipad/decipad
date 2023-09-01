import { cssVar } from '../../primitives';

export const Snapshot = (): ReturnType<React.FC> => {
  return (
    <svg
      width="21"
      height="20"
      viewBox="0 0 21 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3.78125 9.52168C3.78125 8.80371 4.36328 8.22168 5.08125 8.22168H6.19369V13.0466H5.08125C4.36328 13.0466 3.78125 12.4645 3.78125 11.7466V9.52168Z"
        stroke={cssVar('iconColorHeavy')}
      />
      <path
        d="M8.4461 5.87158H7.97817C6.94444 5.87158 6.10645 6.70958 6.10645 7.74331V12.8905C6.10645 13.9243 6.94444 14.7623 7.97817 14.7623H8.4461"
        stroke={cssVar('iconColorHeavy')}
        strokeWidth="1.2"
        strokeLinecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M8.91406 5.87172C8.91406 4.838 9.75206 4 10.7858 4H14.9972C16.0309 4 16.8689 4.838 16.8689 5.87172V13.8266C16.8689 14.8603 16.0309 15.6983 14.9972 15.6983H10.7858C9.75206 15.6983 8.91406 14.8603 8.91406 13.8266V5.87172Z"
        stroke={cssVar('iconColorHeavy')}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
