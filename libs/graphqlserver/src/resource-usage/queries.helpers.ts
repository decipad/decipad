import {
  OPEN_AI_TOKENS_LIMIT,
  ResourceUsageRecord,
} from '@decipad/backendtypes';
import {
  COMPLETION_TOKENS_USED,
  PROMPT_TOKENS_USED,
  getResource,
} from '@decipad/tables';

// TODO: Add to a more generic place.
const GPT_MODEL = 'gpt-4-1106-preview';

export type FrontendAiUsageRecord = ResourceUsageRecord & {
  quotaLimit: number;
};

export const getAiUsage = async (
  consumer: 'users' | 'workspaces',
  consumerId: string
): Promise<Array<FrontendAiUsageRecord>> => {
  const tokensUsed: Array<ResourceUsageRecord | undefined> = await Promise.all([
    getResource({
      resource: 'openai',
      subType: GPT_MODEL,
      field: PROMPT_TOKENS_USED,
      consumer,
      consumerId,
    }),
    getResource({
      resource: 'openai',
      subType: GPT_MODEL,
      field: COMPLETION_TOKENS_USED,
      consumer,
      consumerId,
    }),
  ]);

  return tokensUsed
    .filter((t): t is ResourceUsageRecord => t != null)
    .map((t) => ({
      ...t,
      quotaLimit: OPEN_AI_TOKENS_LIMIT,
    }));
};
