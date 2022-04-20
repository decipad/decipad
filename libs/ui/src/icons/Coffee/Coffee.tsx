import { cssVar } from '../../primitives';

export const Coffee = (): ReturnType<React.FC> => {
  return (
    <svg fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <title>Coffee</title>
      <path
        d="M7.25 8.75H6.75C5.64543 8.75 4.75 9.64543 4.75 10.75V13.25C4.75 14.3546 5.64543 15.25 6.75 15.25H7.25"
        stroke={cssVar('currentTextColor')}
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></path>
      <path
        d="M19.25 5.75H7.75V16.25C7.75 17.3546 8.64543 18.25 9.75 18.25H17.25C18.3546 18.25 19.25 17.3546 19.25 16.25V5.75Z"
        stroke={cssVar('currentTextColor')}
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></path>
    </svg>
  );
};
