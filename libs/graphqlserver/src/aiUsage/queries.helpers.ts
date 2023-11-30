import { TokensUsedProps } from '@decipad/backendtypes';
import { aiusage } from '@decipad/services';

export const getAiUsage = async (
  resourceId: string,
  resourceType: 'users' | 'workspaces'
): Promise<TokensUsedProps | undefined> => {
  return aiusage.usage(resourceId, resourceType);
};
