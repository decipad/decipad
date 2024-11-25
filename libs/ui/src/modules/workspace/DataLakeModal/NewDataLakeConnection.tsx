import { FC, useCallback } from 'react';
import { DataLakePossibleDataConnection } from './ActiveDataLake';
import { Button } from '../../../shared/atoms';

export interface NewDataLakeConnectionProps {
  connection: DataLakePossibleDataConnection;
  newConnectionAction: (
    connection: DataLakePossibleDataConnection['sourceType']
  ) => Promise<unknown>;
}

export const NewDataLakeConnection: FC<NewDataLakeConnectionProps> = ({
  connection,
  newConnectionAction,
}) => {
  return (
    <div>
      <h1>{connection.displayName}</h1>
      <p>{connection.description}</p>
      <Button
        onClick={useCallback(
          () => newConnectionAction(connection.sourceType),
          [newConnectionAction, connection.sourceType]
        )}
      >
        Add {connection.displayName} connection
      </Button>
    </div>
  );
};
