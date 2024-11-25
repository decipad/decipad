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
  realm: string;
  teaser: string;
}

export interface ActiveDataLakeProps {
  connections?: DataLakeDataConnection[];
  availableConnections?: DataLakePossibleDataConnection[];
}

export const ActiveDataLake: FC<ActiveDataLakeProps> = ({
  connections,
  availableConnections,
}) => {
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
            <NewDataLakeConnection {...conn} key={conn.realm} />
          ))}
        </>
      ) : null}
    </>
  );
};
