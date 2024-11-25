import { FC, useCallback, useEffect, useMemo } from 'react';
import {
  DataLakeNewConnectionModal as DataLakeNewConnectionModalUI,
  Loading,
} from '@decipad/ui';
import { useToast } from '@decipad/toast';
import { useDataLake } from '../hooks/useDataLake';
import { useParams } from 'react-router-dom';

interface DataLakeModalProps {
  closeAction: () => void;
  workspaceId: string;
  createdNewConnectionAction: (type: string) => unknown;
}

export const NewDataLakeConnectionModal: FC<DataLakeModalProps> = ({
  closeAction,
  workspaceId,
  createdNewConnectionAction,
}) => {
  console.log('NewDataLakeConnectionModal');
  const { connType } = useParams();
  const { dataLake, isLoading, isError, error, createDataLakeConnection } =
    useDataLake(workspaceId);

  const conn = useMemo(() => {
    return dataLake?.availableConnections.find(
      (c) => c.sourceType === connType
    );
  }, [dataLake, connType]);

  const toast = useToast();

  useEffect(() => {
    if (error) {
      console.error('error', error);
      toast.error(error.message ?? 'Unknown error');
    }
  }, [error, toast]);

  const createNewConnectionAction = useCallback(
    async (type: string, config: unknown) => {
      try {
        await createDataLakeConnection(type, config);
        createdNewConnectionAction(type);
      } catch (err) {
        console.error('error', err);
        toast.error((err as Error).message ?? 'Unknown error');
      }
    },
    [createDataLakeConnection, createdNewConnectionAction, toast]
  );

  console.log('connType', connType);

  if (isLoading || isError || !conn) {
    return <Loading />;
  }

  return (
    <DataLakeNewConnectionModalUI
      connection={conn}
      closeAction={closeAction}
      createNewConnectionAction={createNewConnectionAction}
    />
  );
};
