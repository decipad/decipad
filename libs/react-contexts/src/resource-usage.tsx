import type { AiUsage } from '@decipad/interfaces';
import type { FC, ReactNode } from 'react';
import { createContext, useCallback, useContext, useState } from 'react';

type ResourceUsage = AiUsage & { queries: number; queriesQuotaLimit: number };

type AiUsageActions = ResourceUsage & {
  updateUsage: (usage: Partial<ResourceUsage>) => void;
  increaseQuotaLimit: (quotaLimit: number) => void;
};

const ResourceUsageContext = createContext<AiUsageActions>({
  queries: 0,
  queriesQuotaLimit: 0,

  promptTokensUsed: 0,
  completionTokensUsed: 0,
  tokensQuotaLimit: 0,
  hasReachedLimit: false,
  updateUsage: () => {},
  increaseQuotaLimit: () => {},
});

export const ResourceUsageProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [resourceUsage, setResourceUsage] = useState<ResourceUsage>({
    queries: 0,
    queriesQuotaLimit: 0,

    promptTokensUsed: 0,
    completionTokensUsed: 0,
    tokensQuotaLimit: 0,
    hasReachedLimit: false,
  });

  const updateUsage = useCallback<AiUsageActions['updateUsage']>((usage) => {
    setResourceUsage((currentUsage) => ({ ...currentUsage, ...usage }));
  }, []);

  const increaseQuotaLimit = useCallback<AiUsageActions['increaseQuotaLimit']>(
    (limit) => {
      setResourceUsage((currentUsage) => ({
        ...currentUsage,
        quotaLimit: currentUsage.tokensQuotaLimit ?? 0 + limit,
      }));
    },
    []
  );

  return (
    <ResourceUsageContext.Provider
      value={{
        ...resourceUsage,
        updateUsage,
        increaseQuotaLimit,
      }}
    >
      {children}
    </ResourceUsageContext.Provider>
  );
};

export const useResourceUsage = () => useContext(ResourceUsageContext);
