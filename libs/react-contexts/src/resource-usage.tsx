import { useIncrementQueryCountMutation } from '@decipad/graphql-client';
import type { AiUsage } from '@decipad/interfaces';
import type { FC, ReactNode } from 'react';
import { createContext, useCallback, useContext, useState } from 'react';

type ResourceUsage = AiUsage & {
  // TODO: These should be behind a record, one for AI one for this.
  queries: number;
  queriesQuotaLimit: number;
  hasReachedQueryLimit: boolean;
  isNearQueryLimit: boolean;
};

type ResourceUsageActions = ResourceUsage & {
  updateUsage: (usage: Partial<ResourceUsage>) => void;
  incrementQueryUsage: () => void;
  incrementQueryUsageWithBackend: (workspaceId: string) => void;

  increaseQuotaLimit: (quotaLimit: number) => void;
};

const NEAR_THRESHHOLD = 0.75;

const ResourceUsageContext = createContext<ResourceUsageActions>({
  queries: 0,
  queriesQuotaLimit: 0,
  hasReachedQueryLimit: false,
  isNearQueryLimit: false,

  promptTokensUsed: 0,
  completionTokensUsed: 0,
  tokensQuotaLimit: 0,
  hasReachedLimit: false,

  updateUsage: () => {},
  increaseQuotaLimit: () => {},
  incrementQueryUsage: () => {},
  incrementQueryUsageWithBackend: () => {},
});

function getMergedUsage(
  original: ResourceUsage,
  update: Partial<ResourceUsage>
) {
  const updatedUsage = { ...original, ...update };

  updatedUsage.hasReachedQueryLimit =
    updatedUsage.queries >= updatedUsage.queriesQuotaLimit;

  updatedUsage.isNearQueryLimit =
    updatedUsage.queries / updatedUsage.queriesQuotaLimit > NEAR_THRESHHOLD;

  return updatedUsage;
}

export const ResourceUsageProvider: FC<{
  children: ReactNode;
}> = ({ children }) => {
  const [resourceUsage, setResourceUsage] = useState<ResourceUsage>({
    queries: 0,
    queriesQuotaLimit: 0,
    hasReachedQueryLimit: false,
    isNearQueryLimit: false,

    promptTokensUsed: 0,
    completionTokensUsed: 0,
    tokensQuotaLimit: 0,
    hasReachedLimit: false,
  });

  const [, incrementBackendQueryCount] = useIncrementQueryCountMutation();

  const updateUsage = useCallback<ResourceUsageActions['updateUsage']>(
    (usage) => {
      setResourceUsage((currentUsage) => getMergedUsage(currentUsage, usage));
    },
    []
  );

  const increaseQuotaLimit = useCallback<
    ResourceUsageActions['increaseQuotaLimit']
  >((limit) => {
    setResourceUsage((currentUsage) => ({
      ...currentUsage,
      quotaLimit: currentUsage.tokensQuotaLimit ?? 0 + limit,
    }));
  }, []);

  const incrementQueryUsage = useCallback<
    ResourceUsageActions['incrementQueryUsage']
  >(() => {
    setResourceUsage((currentUsage) =>
      getMergedUsage(currentUsage, {
        queries: currentUsage.queries + 1,
      })
    );
  }, []);

  const incrementQueryUsageWithBackend = useCallback<
    ResourceUsageActions['incrementQueryUsageWithBackend']
  >(
    (workspaceId) => {
      incrementQueryUsage();
      incrementBackendQueryCount({ id: workspaceId }).catch(console.error);
    },
    [incrementBackendQueryCount, incrementQueryUsage]
  );

  return (
    <ResourceUsageContext.Provider
      value={{
        ...resourceUsage,
        updateUsage,
        increaseQuotaLimit,
        incrementQueryUsage,
        incrementQueryUsageWithBackend,
      }}
    >
      {children}
    </ResourceUsageContext.Provider>
  );
};

export const useResourceUsage = () => useContext(ResourceUsageContext);
