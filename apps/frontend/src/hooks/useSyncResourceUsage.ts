import {
  Maybe,
  ResourceUsage,
  WorkspaceSubscription,
} from '@decipad/graphql-client';
import { useResourceUsage } from '@decipad/react-contexts';
import { getDefined } from '@decipad/utils';
import { useEffect, useRef } from 'react';

type useSyncResourceUsageProps = {
  workspaceId?: string;
  workspaceSubscription?: Maybe<Partial<WorkspaceSubscription>>;
  resourceUsages?: Maybe<ResourceUsage>[];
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
    const aiLimit = workspaceSubscription?.credits || 0;
    let extraTokens = 0;
    let promptTokens = 0;
    let completionTokens = 0;

    if (resourceUsages) {
      resourceUsages
        .filter((u) => u?.resourceType === 'openai')
        .forEach((u) => {
          if (u?.id.includes('prompt')) {
            promptTokens = u.consumption;
          }

          if (u?.id.includes('completion')) {
            completionTokens = u.consumption;
          }

          if (u?.id.includes('extra-credits')) {
            extraTokens += getDefined(
              u.originalAmount,
              'extra credit records always have `originalAmount`'
            );
          }
        });
    }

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
        extraTokens,
      });
      prevWorkspaceId.current = workspaceId;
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
