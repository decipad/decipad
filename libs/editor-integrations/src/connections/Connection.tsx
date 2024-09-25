import type { FC } from 'react';
import type { ConnectionProps } from './types';

import { CodeConnection } from './code';
import { CSVConnection } from './csv';
import { SQLConnection } from './sql';
import { NotionConnection } from './notion';
import { GoogleSheetConnection } from './gsheet';

// Component used for different types of connection. A bridge.
export const Connection: FC<ConnectionProps> = (props) => {
  if (props.stage !== 'connect') {
    return null;
  }

  switch (props.connectionType) {
    case 'codeconnection':
      return <CodeConnection {...props} />;
    case 'mysql':
      return <SQLConnection {...props} />;
    case 'notion':
      return <NotionConnection {...props} />;
    case 'gsheets':
      return <GoogleSheetConnection {...props} />;
    case 'csv':
      return <CSVConnection {...props} />;
    default:
      return null;
  }
};
