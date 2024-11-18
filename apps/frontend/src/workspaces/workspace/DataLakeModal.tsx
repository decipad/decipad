import { FC, useCallback, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { DataLakeModal as DataLakeModalUI, Loading } from '@decipad/ui';
import { fetch } from '@decipad/fetch';
import { useToast } from '@decipad/toast';
import { Boom } from '@hapi/boom';

interface DataLakeModalProps {
  closeAction: () => void;
  workspaceId: string;
}

export const DataLakeModal: FC<DataLakeModalProps> = ({
  closeAction,
  workspaceId,
}) => {
  // const { isLoading, data, error, isError } = useQuery({
  //   queryKey: ['data-lake', workspaceId],
  //   queryFn: async () => {
  //     const result = await fetch(`/api/datalakes/${workspaceId}`, {
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //     });
  //     if (!result.ok) {
  //       if (result.status === 404) {
  //         return null;
  //       }
  //       throw new Error('Failed to fetch data lake');
  //     }
  //     return result.json();
  //   },
  //   refetchOnWindowFocus: false,
  //   refetchOnMount: false,
  // });

  const error = undefined;

  const { mutateAsync: createDataLake, error: createDataLakeError } =
    useMutation({
      mutationFn: async () => {
        const result = await fetch(`/api/datalakes/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            workspaceId,
          }),
        });
        if (!result.ok) {
          const response = (await result.json()) as Boom;
          throw new Error(`Failed to create data lake: ${response.message}`);
        }
      },
    });

  const toast = useToast();

  useEffect(() => {
    if (error || createDataLakeError) {
      console.log('error', error, createDataLakeError);
      toast.error((error || createDataLakeError)?.message ?? 'Unknown error');
    }
  }, [createDataLakeError, error, toast]);

  // if (isLoading || isError) {
  //   return <Loading />;
  // }

  return (
    <DataLakeModalUI
      closeAction={closeAction}
      createDataLake={useCallback(async () => {
        try {
          await createDataLake();
        } catch (err) {
          console.error('error', er);
          toast.error((err as Error).message ?? 'Unknown error');
        }
      }, [createDataLake, toast])}
      dataLake={null}
    />
  );
};
