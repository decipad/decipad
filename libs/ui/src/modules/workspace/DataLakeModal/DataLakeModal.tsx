import { useMemo } from 'react';
import styled from '@emotion/styled';
import { Elements } from '@stripe/react-stripe-js';
import {
  useGetCreditsPlansQuery,
  useGetNotebookMetaQuery,
} from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';
import { env } from '@decipad/client-env';
import { Modal } from '../../../shared';
import { cssVar, p14Regular, p18Medium } from '../../../primitives';
import { AddCreditsPaymentComponent } from './AddCreditsPaymentComponent';

type DataLakeModalProps = {
  closeAction: () => void;
  credits?: number;
  workspaceId?: string;
};

export const DataLakeModal: React.FC<DataLakeModalProps> = ({
  closeAction,
  workspaceId,
}) => {
  return (
    <Modal title="Data lake settings" defaultOpen={true} onClose={closeAction}>
      <ModalWrapper>
        <ModalSubtitle>Hey</ModalSubtitle>
        <p css={p14Regular}>Yo</p>
      </ModalWrapper>
    </Modal>
  );
};

const ModalSubtitle = styled.div(p18Medium, {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: '8px',
});

const ModalWrapper = styled.div({
  borderRadius: '12px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  padding: '20px',
});
