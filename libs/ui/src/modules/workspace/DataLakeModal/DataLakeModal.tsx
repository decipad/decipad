import styled from '@emotion/styled';
import { Button, Modal } from '../../../shared';
import { cssVar, p12Regular } from '../../../primitives';
import { FC, useCallback, useState } from 'react';
import { DataLake, DataLakeProps } from './DataLake';
import { ErrorMessage } from '../../editor/ErrorMessage/ErrorMessage';

type DataLakeModalProps = {
  error?: Error;
  dataLake?: DataLakeProps['dataLake'];
  closeAction: () => void;
  createDataLakeAction: () => Promise<void>;
  newConnectionAction: (connection: string) => Promise<unknown>;
  editConnectionAction: (connection: string) => Promise<unknown>;
};

const CreateDataLake: FC<Pick<DataLakeModalProps, 'createDataLakeAction'>> = ({
  createDataLakeAction,
}) => {
  const [creating, setCreating] = useState(false);
  return (
    <div>
      <p css={p12Regular}>You don't have a data lake in this workspace.</p>
      <Button
        disabled={creating}
        onClick={useCallback(async () => {
          setCreating(true);
          try {
            await createDataLakeAction();
          } finally {
            setCreating(false);
          }
        }, [createDataLakeAction])}
      >
        {creating ? 'Creating...' : 'Create Data Lake'}
      </Button>
    </div>
  );
};

export const DataLakeModal: React.FC<DataLakeModalProps> = ({
  error,
  dataLake,
  closeAction,
  createDataLakeAction,
  newConnectionAction,
  editConnectionAction,
}) => {
  return (
    <Modal title="Data lake settings" defaultOpen={true} onClose={closeAction}>
      <ModalWrapper>
        {error ? (
          <ErrorMessage error={error} />
        ) : dataLake ? (
          <DataLake
            dataLake={dataLake}
            newConnectionAction={newConnectionAction}
            editConnectionAction={editConnectionAction}
          />
        ) : (
          <CreateDataLake createDataLakeAction={createDataLakeAction} />
        )}
      </ModalWrapper>
    </Modal>
  );
};

const ModalWrapper = styled.div({
  borderRadius: '12px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  padding: '20px',
});
