import { TokensUsedProps, OPEN_AI_TOKENS_LIMIT } from '@decipad/backendtypes';
import { aiusage } from '@decipad/services';

export const getAiUsage = async (
  resourceId: string,
  resourceType: 'users' | 'workspaces'
): Promise<TokensUsedProps | undefined> => {
  const tokensUsed = await aiusage.usage(resourceId, resourceType);

  return {
    ...tokensUsed,
    quotaLimit: OPEN_AI_TOKENS_LIMIT,
  };
};
