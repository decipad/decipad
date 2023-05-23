import { useConnectionStore } from '@decipad/react-contexts';
import { FC } from 'react';
import { CodeConnection } from './CodeConnection';

// Component used for different types of connection. A bridge.
export const Connection: FC = () => {
  const store = useConnectionStore();

  switch (store.connectionType) {
    case undefined:
      return null;
    case 'codeconnection':
      return <CodeConnection />;
    // STUB
    default:
      return null;
  }
};
