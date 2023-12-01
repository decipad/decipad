import { AiUsageRecord } from '@decipad/backendtypes';
import { tables } from '@decipad/tables';

/**
 * @returns the number of tokens (OpenAI Tokens) used by user/workspace.
 */
export async function usage(
  id: string,
  resourceType: 'users' | 'workspaces'
): Promise<Array<AiUsageRecord>> {
  const { aiusage } = await tables();

  const key = `/${resourceType}/${id}`;

  const resourceUsage = await aiusage.query({
    IndexName: 'byResourceId',
    KeyConditionExpression: 'resource_id = :resource_id',
    ExpressionAttributeValues: {
      ':resource_id': key,
    },
  });

  // TODO: should separate by model.
  return resourceUsage.Items;
}

export async function sumUsage(
  id: string,
  resourceType: 'users' | 'workspaces'
): Promise<{ promptTokensUsed: number; completionTokensUsed: number }> {
  const allUsage = await usage(id, resourceType);

  let promptTokensUsed = 0;
  let completionTokensUsed = 0;
  for (const s of allUsage) {
    promptTokensUsed += s.promptTokensUsed;
    completionTokensUsed += s.completionTokensUsed;
  }

  return {
    promptTokensUsed,
    completionTokensUsed,
  };
}
