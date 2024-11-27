import { FC, useCallback } from 'react';
import { DataLakePossibleDataConnection } from './ActiveDataLake';
import { Button } from '../../../shared/atoms';
import { h1, p8Regular } from '../../../primitives';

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
      <h1 css={h1}>{connection.displayName}</h1>
      <p css={p8Regular}>{connection.description}</p>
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
