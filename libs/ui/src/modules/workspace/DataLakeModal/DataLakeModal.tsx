import styled from '@emotion/styled';
import { Button, Modal } from '../../../shared';
import { cssVar } from '../../../primitives';
import { FC, useCallback, useState } from 'react';

type DataLakeModalProps = {
  dataLake: null | {};
  closeAction: () => void;
  createDataLake: () => Promise<void>;
};

const CreateDataLake: FC<Pick<DataLakeModalProps, 'createDataLake'>> = ({
  createDataLake,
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
            await createDataLake();
          } finally {
            setCreating(false);
          }
        }, [createDataLake])}
      >
        {creating ? 'Creating...' : 'Create Data Lake'}
      </Button>
    </div>
  );
};

export const DataLakeModal: React.FC<DataLakeModalProps> = ({
  dataLake,
  closeAction,
  createDataLake,
}) => {
  return (
    <Modal title="Data lake settings" defaultOpen={true} onClose={closeAction}>
      <ModalWrapper>
        {dataLake ? (
          <div>DataLake</div>
        ) : (
          <CreateDataLake createDataLake={createDataLake} />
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
