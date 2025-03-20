import type { FC } from 'react';
import type { ConnectionProps } from './types';
import { SetIntegrationState } from '../state';
import { SQLConnection } from './SQLConnection';
import { GSheetUrl } from './GSheetUrl';
import { NotionConnection } from './NotionConnection';
import { CodeConnection } from './CodeConnection';

export const Connection = <T extends SetIntegrationState['integration']>(
  props: ConnectionProps<T>
): ReturnType<FC> => {
  switch (props.type) {
    case 'datalake':
    case 'mysql':
      return (
        <SQLConnection {...(props as ConnectionProps<'mysql' | 'datalake'>)} />
      );
    case 'gsheets':
      return <GSheetUrl {...(props as ConnectionProps<'gsheets'>)} />;
    case 'notion':
      return <NotionConnection {...(props as ConnectionProps<'notion'>)} />;
    case 'codeconnection':
      return (
        <CodeConnection {...(props as ConnectionProps<'codeconnection'>)} />
      );
    default:
      return null;
  }
};
