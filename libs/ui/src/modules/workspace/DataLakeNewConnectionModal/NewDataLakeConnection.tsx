import { FC, useCallback } from 'react';
import { Remark } from 'react-remark';
import { DataLakePossibleDataConnection } from './ActiveDataLake';
import { Button } from '../../../shared/atoms';
import { Modal } from '../../../shared/molecules/Modal/Modal';

export interface NewDataLakeConnectionProps {
  connection: DataLakePossibleDataConnection;
  closeAction: () => void;
  createNewConnectionAction: (
    connection: DataLakePossibleDataConnection['sourceType'],
    config: object
  ) => Promise<void>;
}

export const DataLakeNewConnectionModal: FC<NewDataLakeConnectionProps> = ({
  connection,
  closeAction,
  createNewConnectionAction,
}) => {
  return (
    <Modal
      title={`Create new ${connection.displayName} connection`}
      defaultOpen={true}
      onClose={closeAction}
    >
      <Remark>{connection.configInstructionsMarkdown}</Remark>
      <Button
        onClick={useCallback(
          () => createNewConnectionAction(connection.sourceType),
          [createNewConnectionAction, connection.sourceType]
        )}
      >
        Add {connection.displayName} connection
      </Button>
    </Modal>
  );
};
