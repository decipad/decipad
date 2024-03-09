import { cssVar } from '../../primitives';

export const Unsplash = (): ReturnType<React.FC> => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    fill={cssVar('iconColorHeavy')}
  >
    <title>Unsplash</title>
    <path d="M10 9V0h12v9H10zm12 5h10v18H0V14h10v9h12v-9z" />
  </svg>
);
