import {
  Maybe,
  ResourceUsage,
  WorkspaceSubscription,
} from '@decipad/graphql-client';
import { useResourceUsage } from '@decipad/react-contexts';
import { useEffect, useRef } from 'react';

type useSyncResourceUsageProps = {
  workspaceId?: string;
  workspaceSubscription?: Maybe<Partial<WorkspaceSubscription>>;
  resourceUsages?: Maybe<ResourceUsage>[];
};

const getAssistantConsumption = (usages: Maybe<ResourceUsage>[]) => {
  let promptTokens = 0;
  let completionTokens = 0;
  let extraCredits = 0;

  usages.forEach((usage) => {
    if (usage?.resourceType === 'openai') {
      if (usage.id.includes('prompt')) {
        promptTokens = usage.consumption;
      }

      if (usage.id.includes('completion')) {
        completionTokens = usage.consumption;
      }

      if (usage.id.includes('extra-credits')) {
        extraCredits = usage.consumption;
      }
    }
  });

  return {
    promptTokens,
    completionTokens,
    extraCredits,
  };
};

const getStorageConsumption = (usages: Maybe<ResourceUsage>[]) => {
  return usages.reduce((acc, usage) => {
    if (usage?.resourceType === 'openai') {
      return acc + usage.consumption;
    }
    return acc;
  }, 0);
};
/**
 * This hook is used to sync the resource usage with the database.
 * All of the ugliest logic to do this this belongs here, isolated from other parts of code.
 */
export const useSyncResourceUsage = ({
  workspaceId,
  workspaceSubscription,
  resourceUsages,
}: useSyncResourceUsageProps) => {
  const prevWorkspaceId = useRef<string | undefined>(undefined);
  const [openai, updateAssistantUsage, updateAssistantLimit] = useResourceUsage(
    (state) => [
      state.openai,
      state.updateAssistantUsage,
      state.updateAssistantLimit,
    ]
  );

  prevWorkspaceId.current = workspaceId;

  useEffect(() => {
    if (resourceUsages) {
      const aiLimit = workspaceSubscription?.credits || 0;
      const { promptTokens, completionTokens, extraCredits } =
        getAssistantConsumption(resourceUsages);

      /* we only want to update the usage with the DB values when the user refreshes the page OR
       * if the workspace Id has changed
       */
      if (
        (!openai.used && !openai.limit) ||
        prevWorkspaceId.current !== workspaceId
      ) {
        updateAssistantUsage({
          promptTokensUsed: promptTokens,
          completionTokensUsed: completionTokens,
        });
        updateAssistantLimit({
          tokensLimit: aiLimit,
          extraTokens: extraCredits,
        });
        prevWorkspaceId.current = workspaceId;
      }
    }
  }, [
    updateAssistantUsage,
    updateAssistantLimit,
    workspaceId,
    workspaceSubscription,
    resourceUsages,
    openai.used,
    openai.limit,
  ]);
};
