import { Workspace } from '@decipad/graphql-client';
import { useResourceUsage } from '@decipad/react-contexts';
import { getDefined } from '@decipad/utils';
import { useEffect, useRef } from 'react';

/*
 * This hook is used to sync the resource usage with the database.
 * All of the ugliest logic to do this this belongs here, isolated from good code.
 */
export const useSyncResourceUsage = (workspace?: Partial<Workspace>) => {
  const prevWorkspaceId = useRef<string | undefined>(undefined);
  const [openai, updateAssistantUsage, updateAssistantLimit] = useResourceUsage(
    (state) => [
      state.openai,
      state.updateAssistantUsage,
      state.updateAssistantLimit,
    ]
  );

  prevWorkspaceId.current = workspace?.id;

  useEffect(() => {
    const aiLimit = workspace?.workspaceSubscription?.credits || 0;
    let extraTokens = 0;
    let promptTokens = 0;
    let completionTokens = 0;

    (workspace?.resourceUsages || [])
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

    /* we only want to update the usage with the DB values when the user refreshes the page OR
     * if the workspace Id has changed
     */
    if (
      (openai.used == null && openai.limit == null) ||
      prevWorkspaceId.current !== workspace?.id
    ) {
      updateAssistantUsage({
        promptTokensUsed: promptTokens,
        completionTokensUsed: completionTokens,
      });
      updateAssistantLimit({
        tokensLimit: aiLimit,
        extraTokens,
      });
      prevWorkspaceId.current = workspace?.id;
    }
  }, [
    updateAssistantUsage,
    updateAssistantLimit,
    workspace?.id,
    openai.used,
    openai.limit,
    workspace?.workspaceSubscription?.credits,
    workspace?.resourceUsages,
  ]);
};
