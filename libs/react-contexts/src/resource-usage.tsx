import type { AiUsage } from '@decipad/interfaces';
import type { FC, ReactNode } from 'react';
import { createContext, useCallback, useContext, useState } from 'react';

type AiUsageActions = AiUsage & {
  updateUsage: (usage: Partial<AiUsage>) => void;
  increaseQuotaLimit: (quotaLimit: number) => void;
};

const ResourceUsageContext = createContext<AiUsageActions>({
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
  const [promptTokensUsed, setPromptTokensUsed] = useState(0);
  const [completionTokensUsed, setCompletionTokensUsed] = useState(0);
  const [quotaLimit, setQuotaLimit] = useState(0);
  const [hasReachedLimit, setHasReachedLimit] = useState(false);

  // TODO: maybe get rid of this completely, and rely purely on graphql.

  const updateUsage = useCallback<AiUsageActions['updateUsage']>(
    (usage) => {
      if (usage.promptTokensUsed != null) {
        setPromptTokensUsed(usage.promptTokensUsed);
      }

      if (usage.completionTokensUsed != null) {
        setCompletionTokensUsed(usage.completionTokensUsed);
      }

      if (usage.tokensQuotaLimit != null) {
        setQuotaLimit(usage.tokensQuotaLimit);
      }

      if (completionTokensUsed + promptTokensUsed >= quotaLimit) {
        setHasReachedLimit(true);
      }
    },
    [completionTokensUsed, promptTokensUsed, quotaLimit]
  );

  const increaseQuotaLimit = useCallback<AiUsageActions['increaseQuotaLimit']>(
    (limit) => {
      setQuotaLimit((l) => l + limit);
    },
    []
  );

  return (
    <ResourceUsageContext.Provider
      value={{
        promptTokensUsed,
        completionTokensUsed,
        tokensQuotaLimit: quotaLimit,
        hasReachedLimit,
        updateUsage,
        increaseQuotaLimit,
      }}
    >
      {children}
    </ResourceUsageContext.Provider>
  );
};

export const useResourceUsage = () => useContext(ResourceUsageContext);
