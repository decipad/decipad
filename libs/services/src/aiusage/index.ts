import { TokensUsedProps } from '@decipad/backendtypes';
import { tables } from '@decipad/tables';

/**
 * @returns the number of tokens (OpenAI Tokens) used by user/workspace.
 */
export async function usage(
  id: string,
  resourceType: 'users' | 'workspaces'
): Promise<TokensUsedProps> {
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
    (p, n) => ({
      promptTokensUsed: p.promptTokensUsed + n.promptTokensUsed,
      completionTokensUsed: p.completionTokensUsed + n.completionTokensUsed,
    }),
    {
      promptTokensUsed: 0,
      completionTokensUsed: 0,
    }
  );

  return totalTokensUsed;
}
