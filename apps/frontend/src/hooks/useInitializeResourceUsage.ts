import { Workspace } from '@decipad/graphql-client';
import { useResourceUsage } from '@decipad/react-contexts';
import { getDefined } from '@decipad/utils';
import { useEffect, useRef } from 'react';

type WorkspaceWithSubscriptionAndResource = Pick<
  Workspace,
  'workspaceSubscription' | 'resourceUsages'
>;

/**
 * Research into hooks similar to zustand, where you can choose the reactivity you want.
 */
export const useInitializeResourceUsage = (
  workspace: WorkspaceWithSubscriptionAndResource | undefined | null
): void => {
  const { ai, queries } = useResourceUsage();

  const hasInitialized = useRef(false);

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    if (workspace == null || workspace.workspaceSubscription == null) {
      // Shouldn't happen. Because even free users have `workspaceSubscription`
      return;
    }

    // TODO: is this correct? getDefined will crash the app, might affect some users.
    const queryLimit = getDefined(workspace.workspaceSubscription.queries);
    const queryUsage =
      workspace.resourceUsages?.find((r) => r?.resourceType === 'queries')
        ?.consumption ?? 0;

    queries.updateUsage({ usage: queryUsage, quotaLimit: queryLimit });

    const aiLimit = getDefined(workspace.workspaceSubscription.credits);
    const aiUsage =
      workspace.resourceUsages?.find((r) => r?.resourceType === 'openai')
        ?.consumption ?? 0;

    ai.updateUsage({ usage: aiUsage, quotaLimit: aiLimit });
  }, [ai, workspace, queries]);
};
