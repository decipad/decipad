import { Result } from '@decipad/computer';
import { useConnectionStore } from '@decipad/react-contexts';
import { FC } from 'react';
import { CodeConnection } from './CodeConnection';

export interface ConnectionProps {
  setResultPreview: (res: Result.Result) => void;
}

// Component used for different types of connection. A bridge.
export const Connection: FC<ConnectionProps> = (props) => {
  const store = useConnectionStore();

  switch (store.connectionType) {
    case undefined:
      return null;
    case 'codeconnection':
      return <CodeConnection {...props} />;
    // STUB
    default:
      return null;
  }
};
