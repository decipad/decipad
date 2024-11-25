import { FC, useCallback } from 'react';
import { Remark } from 'react-remark';
import { useToast } from '@decipad/toast';
import type { DataLakePossibleDataConnection } from '../DataLakeModal/ActiveDataLake';
import { Modal } from '../../../shared/molecules/Modal/Modal';
import { JSONSchemaForm } from '../../../shared/organisms/JSONSchemaForm/JSONSchemaForm';

export interface NewDataLakeConnectionProps {
  connection: DataLakePossibleDataConnection;
  closeAction: () => void;
  createNewConnectionAction: (
    connection: DataLakePossibleDataConnection['sourceType'],
    config: unknown
  ) => Promise<void>;
}

export const DataLakeNewConnectionModal: FC<NewDataLakeConnectionProps> = ({
  connection,
  closeAction,
  createNewConnectionAction,
}) => {
  const toast = useToast();
  return (
    <Modal
      title={`Create new ${connection.displayName} connection`}
      defaultOpen={true}
      onClose={closeAction}
    >
      <Remark>{connection.configInstructionsMarkdown}</Remark>
      <JSONSchemaForm
        schema={connection.configSchema}
        onError={useCallback(
          (errors) => {
            for (const error of errors) {
              toast.error(error.message ?? 'Unknown error');
            }
          },
          [toast]
        )}
        onSubmit={useCallback(
          (data) => {
            return createNewConnectionAction(connection.sourceType, data);
          },
          [connection.sourceType, createNewConnectionAction]
        )}
      />
    </Modal>
  );
};
