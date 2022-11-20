import { cssVar } from '../../primitives';

export const FolderCross = (): ReturnType<React.FC> => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <title>Folder Cross</title>
    <path
      stroke={cssVar('currentTextColor')}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="M19.25 12.25v-2.5a2 2 0 0 0-2-2H4.75v9.5a2 2 0 0 0 2 2h5.5M13.5 7.5l-.931-1.708a2 2 0 0 0-1.756-1.042H6.75a2 2 0 0 0-2 2V11m11 4.75 1.75 1.75m0 0 1.75 1.75M17.5 17.5l1.75-1.75M17.5 17.5l-1.75 1.75"
    />
  </svg>
);
