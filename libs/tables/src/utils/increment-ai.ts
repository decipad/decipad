import { tables } from '../tables';

type tokensUsedProps = {
  total: number;
  prompt: number;
  completion: number;
};

type UpdateAiProps = {
  id: string;
  resourceType: 'users' | 'workspaces';
  aiModel: string;
  // Null for convenience.
  tokensUsed?: tokensUsedProps;
};

export async function insertOrUpdateUsage({
  id,
  resourceType,
  aiModel,
  tokensUsed,
}: UpdateAiProps): Promise<void> {
  if (!tokensUsed) return;
  const compositeKey = `/${resourceType}/${id}`;
  const { aiusage } = await tables();
  const { total, prompt, completion } = tokensUsed;

  await aiusage.increment({
    id: compositeKey,
    totalTokensUsed: total,
    promptTokens: prompt,
    completionTokens: completion,
    ai_model: aiModel,
  });
}

/**
 * Helper function when you only have a connection ID.
 * Primarily used with `streaming` assistant.
 */
export async function updateAiUsageFromConn(
  connectionId: string,
  props: Omit<UpdateAiProps, 'id'>
): Promise<void> {
  const { connections } = await tables();
  const connection = await connections.get({ id: connectionId });
  if (!connection) {
    console.error(`ERROR: cannot find connection with ID ${connectionId}`);
    return;
  }

  if (!connection.user_id) {
    console.error(
      `ERROR: cannot find connection userID. Conn ID: ${connectionId}`
    );
    return;
  }

  insertOrUpdateUsage({ ...props, id: connection.user_id });
}
