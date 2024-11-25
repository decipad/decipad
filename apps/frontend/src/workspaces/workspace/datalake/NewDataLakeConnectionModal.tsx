import { FC, useCallback, useEffect, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DataLakeModal as DataLakeModalUI, Loading } from '@decipad/ui';
import { fetch } from '@decipad/fetch';
import { useToast } from '@decipad/toast';
import { Boom } from '@hapi/boom';
import { useDataLake } from '../hooks/useDataLake';

interface DataLakeModalProps {
  closeAction: () => void;
  workspaceId: string;
  connType: string;
  createdNewConnectionAction: (type: string) => unknown;
}

export const NewDataLakeConnectionModal: FC<DataLakeModalProps> = ({
  closeAction,
  workspaceId,
  connType,
  createdNewConnectionAction,
}) => {
  const { dataLake, isLoading, isError, error, createDataLakeConnection } =
    useDataLake(workspaceId);

  const conn = useMemo(() => {
    return dataLake?.availableConnections.find((c) => c.sourceType === connType);
  }, [dataLake, connType]);

  const toast = useToast();

  useEffect(() => {
    if (error) {
      console.error('error', error);
      toast.error((error.message ?? 'Unknown error');
    }
  }, [error, toast]);

  const createDataLakeAction = useCallback(async (type: string, config: object) => {
    try {
      await createDataLakeConnection(type, config);
      createdNewConnectionAction(type);
    } catch (err) {
      console.error('error', err);
      toast.error((err as Error).message ?? 'Unknown error');
    }
  }, [toast]);

  if (isLoading || isError) {
    return <Loading />;
  }

  return (
    <DataLakeNewConnectionModalUI
      conn={conn}
      closeAction={closeAction}
      createDataLakeAction={createDataLakeAction}
    />
  );
};
