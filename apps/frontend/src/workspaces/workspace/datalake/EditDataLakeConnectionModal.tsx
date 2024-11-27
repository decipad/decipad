import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  DataLakeEditConnectionModal as DataLakeEditConnectionModalUI,
  Loading,
} from '@decipad/ui';
import { useToast } from '@decipad/toast';
import { useDataLake } from '../hooks/useDataLake';
import { useParams } from 'react-router-dom';

interface DataLakeModalProps {
  closeAction: () => void;
  workspaceId: string;
  editedNewConnectionAction: (type: string) => unknown;
}

type ConnectionState = 'idle' | 'updating' | 'checking' | 'checked';

export const EditDataLakeConnectionModal: FC<DataLakeModalProps> = ({
  closeAction,
  workspaceId,
  editedNewConnectionAction,
}) => {
  const { connType } = useParams();
  console.log('connType', connType);
  const {
    dataLake,
    isLoading,
    error,
    updateDataLakeConnection,
    checkConnection,
  } = useDataLake(workspaceId);
  const [state, setState] = useState<ConnectionState>('idle');

  const conn = useMemo(() => {
    return dataLake?.connections?.find((c) => c.realm === connType);
  }, [dataLake, connType]);

  const toast = useToast();

  useEffect(() => {
    if (error) {
      console.error('error', error);
      toast.error(error.message ?? 'Unknown error');
    }
  }, [error, toast]);

  const updateConnectionAction = useCallback(
    async (type: string, config: unknown) => {
      setState('updating');
      await updateDataLakeConnection(type, config);
      setState('checking');
      await checkConnection(type);
      setState('checked');
      editedNewConnectionAction(type);
      setState('idle');
    },
    [checkConnection, updateDataLakeConnection, editedNewConnectionAction]
  );

  if (isLoading || !conn) {
    return <Loading />;
  }

  return (
    <DataLakeEditConnectionModalUI
      connection={conn}
      initialData={conn?.config}
      closeAction={closeAction}
      state={error ? 'error' : state}
      error={error?.message}
      updateConnectionAction={updateConnectionAction}
    />
  );
};
