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
  incrementQueryUsageWithBackend: () => void;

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

export const ResourceUsageProvider: FC<{
  children: ReactNode;
  workspaceId: string;
}> = ({ children, workspaceId }) => {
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

  /**
   * @deprecated
   *
   * too low level
   */
  const updateUsage = useCallback<ResourceUsageActions['updateUsage']>(
    (usage) => {
      setResourceUsage((currentUsage) => ({ ...currentUsage, ...usage }));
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
    setResourceUsage((currentUsage) => {
      const updatedUsage = { ...currentUsage };

      updatedUsage.queries++;
      updatedUsage.hasReachedQueryLimit =
        updatedUsage.queries >= updatedUsage.queriesQuotaLimit;

      updatedUsage.isNearQueryLimit =
        updatedUsage.queries / updatedUsage.queriesQuotaLimit > NEAR_THRESHHOLD;

      return updatedUsage;
    });
  }, []);

  const incrementQueryUsageWithBackend = useCallback<
    ResourceUsageActions['incrementQueryUsageWithBackend']
  >(() => {
    incrementQueryUsage();
    incrementBackendQueryCount({ id: workspaceId });
  }, [incrementBackendQueryCount, incrementQueryUsage, workspaceId]);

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
