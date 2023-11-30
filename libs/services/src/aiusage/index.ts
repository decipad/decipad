import { tables } from '@decipad/tables';

/**
 * @returns the number of tokens (OpenAI Tokens) used by user/workspace.
 */
export async function usage(
  id: string,
  resourceType: 'users' | 'workspaces'
): Promise<number> {
  const { aiusage } = await tables();

  const key = `/${resourceType}/${id}`;

  const resourceUsage = await aiusage.query({
    IndexName: 'byResourceId',
    KeyConditionExpression: 'resource_id = :resource_id',
    ExpressionAttributeValues: {
      ':resource_id': key,
    },
  });

  // TODO: should seperate by model.
  const totalTokensUsed = resourceUsage.Items.reduce(
    (p, n) => p + n.tokensUsed,
    0
  );

  return totalTokensUsed;
}
