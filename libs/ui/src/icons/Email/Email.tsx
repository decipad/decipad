import { cssVar } from '../../primitives';

export const Email = (): ReturnType<React.FC> => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M3.16663 5.16665C3.16663 4.43027 3.76358 3.83331 4.49996 3.83331H11.5C12.2364 3.83331 12.8333 4.43027 12.8333 5.16665V10.8333C12.8333 11.5697 12.2364 12.1666 11.5 12.1666H4.49996C3.76358 12.1666 3.16663 11.5697 3.16663 10.8333V5.16665Z"
      stroke={cssVar('iconColorHeavy')}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M3.66663 4.33331L7.99996 8.16665L12.3333 4.33331"
      stroke={cssVar('iconColorHeavy')}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);
// (
//   <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
//     <title>Ellipsis</title>
//     <path
//       d="M3.75 8.75C3.0625 8.75 2.5 9.3125 2.5 10C2.5 10.6875 3.0625 11.25 3.75 11.25C4.4375 11.25 5 10.6875 5 10C5 9.3125 4.4375 8.75 3.75 8.75ZM16.25 8.75C15.5625 8.75 15 9.3125 15 10C15 10.6875 15.5625 11.25 16.25 11.25C16.9375 11.25 17.5 10.6875 17.5 10C17.5 9.3125 16.9375 8.75 16.25 8.75ZM10 8.75C9.3125 8.75 8.75 9.3125 8.75 10C8.75 10.6875 9.3125 11.25 10 11.25C10.6875 11.25 11.25 10.6875 11.25 10C11.25 9.3125 10.6875 8.75 10 8.75Z"
//       fill={cssVar('iconColorHeavy')}
//     />
//   </svg>
// );
