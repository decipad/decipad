import { OPEN_AI_TOKENS_LIMIT, AiUsageRecord } from '@decipad/backendtypes';
import { aiusage } from '@decipad/services';

export type FrontendAiUsageRecord = Omit<AiUsageRecord, 'resource_id'> & {
  quotaLimit: number;
};

export const getAiUsage = async (
  resourceId: string,
  resourceType: 'users' | 'workspaces'
): Promise<Array<FrontendAiUsageRecord>> => {
  const tokensUsed = await aiusage.usage(resourceId, resourceType);

  return tokensUsed.map((t) => ({
    ...t,
    quotaLimit: OPEN_AI_TOKENS_LIMIT,
  }));
};
