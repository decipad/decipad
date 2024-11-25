import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export const useDataLake = (workspaceId: string) => {
  const queryKey = useMemo(() => ['data-lake', workspaceId], [workspaceId]);
  const {
    isLoading,
    data: dataLake,
    error,
    isError,
  } = useQuery({
    queryKey,
    queryFn: async () => {
      const result = await fetch(`/api/datalakes/${workspaceId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!result.ok) {
        if (result.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch data lake');
      }
      return result.json();
    },
  });

  return {
    dataLake,
    isLoading,
    isError,
    error,
    queryKey,
  };
};
