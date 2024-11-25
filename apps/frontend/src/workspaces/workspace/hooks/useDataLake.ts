import { once } from '@decipad/utils';
import type { Boom } from '@hapi/boom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { z } from 'zod';

const createDataLakeParser = once(() =>
  z.object({
    state: z.enum(['pending', 'ready', 'inactive']),
    connections: z
      .array(
        z.object({
          realm: z.string(),
          source: z.string(),
          state: z.enum(['pending', 'ready', 'inactive']),
          syncState: z.enum(['syncing', 'synced', 'error']),
          lastSyncedAt: z.number().optional(),
          lastSyncError: z.string().optional(),
        })
      )
      .optional(),
    availableConnections: z.array(
      z.object({
        sourceType: z.string(),
        displayName: z.string(),
        description: z.string(),
        icon: z.string(),
        configSchema: z.object({
          // schema for a JSON schema document
          type: z.enum(['object']),
          required: z.array(z.string()).optional(),
          properties: z.record(z.string(), z.any()),
        }),
        configInstructionsMarkdown: z.string(),
      })
    ),
  })
);

const REFETCH_TIME_MS = 1000 * 5; // 5 seconds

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
          'Content-Type': 'application/json; charset=utf-8',
        },
      });
      if (!result.ok) {
        if (result.status === 404) {
          return null;
        }
        console.error('Failed to fetch data lake', result);
        throw new Error('Failed to fetch data lake');
      }
      return createDataLakeParser().parse(await result.json());
    },
    staleTime: REFETCH_TIME_MS,
  });

  const client = useQueryClient();

  const createDataLakeConnection = useCallback(
    async (type: string, config: unknown) => {
      const result = await fetch(`/api/datalakes/${workspaceId}/connections`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify({
          source: type,
          connectionConfig: config,
        }),
      });
      if (!result.ok) {
        const response = (await result.json()) as Boom;
        throw new Error(
          `Failed to create data lake connection: ${response.message}`
        );
      }
      const data = await result.json();
      client.invalidateQueries({ queryKey });
      return data;
    },
    [workspaceId, client, queryKey]
  );

  return {
    dataLake: dataLake ?? undefined,
    isLoading,
    isError,
    error,
    queryKey,
    createDataLakeConnection,
  };
};
