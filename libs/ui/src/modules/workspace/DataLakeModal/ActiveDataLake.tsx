import { ModalTitle } from '../../../shared/molecules/Modal/styles';
import { FC } from 'react';
import { DataLakeConnection } from './DataLakeConnection';
import { NewDataLakeConnection } from './NewDataLakeConnection';

export interface DataLakeDataConnection {
  realm: string;
  source: string;
  state: 'pending' | 'ready' | 'inactive';
}

export interface DataLakePossibleDataConnection {
  sourceType: string;
  displayName: string;
  description: string;
  icon: string;
  configSchema: Record<string, unknown>;
  configInstructionsMarkdown: string;
}

export interface ActiveDataLakeProps {
  dataLake: {
    state: 'pending' | 'ready' | 'inactive';
    connections?: DataLakeDataConnection[];
    availableConnections?: DataLakePossibleDataConnection[];
  };
  newConnectionAction: (
    connection: DataLakePossibleDataConnection['sourceType']
  ) => Promise<unknown>;
}

export const ActiveDataLake: FC<ActiveDataLakeProps> = ({
  dataLake: { connections, availableConnections },
  newConnectionAction,
}) => {
  console.log('ActiveDataLake', { connections, availableConnections });
  return (
    <>
      {connections ? (
        <>
          <ModalTitle>Connections</ModalTitle>
          {connections?.map((conn) => (
            <DataLakeConnection {...conn} key={conn.realm} />
          ))}
        </>
      ) : null}

      {availableConnections ? (
        <>
          <ModalTitle>Add a connection</ModalTitle>
          {availableConnections?.map((conn) => (
            <NewDataLakeConnection
              key={conn.sourceType}
              connection={conn}
              newConnectionAction={newConnectionAction}
            />
          ))}
        </>
      ) : null}
    </>
  );
};
