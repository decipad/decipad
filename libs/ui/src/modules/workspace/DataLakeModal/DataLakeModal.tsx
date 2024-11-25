import styled from '@emotion/styled';
import { Button, Modal } from '../../../shared';
import { cssVar } from '../../../primitives';
import { FC, useCallback, useState } from 'react';
import { DataLake, DataLakeProps } from './DataLake';

type DataLakeModalProps = {
  dataLake?: DataLakeProps;
  closeAction: () => void;
  createDataLakeAction: () => Promise<void>;
};

const CreateDataLake: FC<Pick<DataLakeModalProps, 'createDataLakeAction'>> = ({
  createDataLakeAction,
}) => {
  const [creating, setCreating] = useState(false);
  return (
    <div>
      <p>You don't have a data lake in this workspace.</p>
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
  dataLake,
  closeAction,
  createDataLakeAction,
}) => {
  return (
    <Modal title="Data lake settings" defaultOpen={true} onClose={closeAction}>
      <ModalWrapper>
        {dataLake ? (
          <DataLake {...dataLake} />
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
