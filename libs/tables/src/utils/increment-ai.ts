import { tables } from '../tables';
import { nanoid } from 'nanoid';

type tokensUsedProps = {
  promptTokensUsed: number;
  completionTokensUsed: number;
};

type UpdateAiProps = {
  id: string;
  resourceType: 'users' | 'workspaces';
  aiModel: string;
  // Null for convenience.
  tokensUsed?: tokensUsedProps;
};

type UpdateBothAiProps = {
  userId: string;
  workspaceId?: string;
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
  const { promptTokensUsed, completionTokensUsed } = tokensUsed;

  const exists = await aiusage.query({
    IndexName: 'byResourceId',
    KeyConditionExpression: 'resource_id = :resource_id',
    ExpressionAttributeValues: {
      ':resource_id': compositeKey,
    },
  });

  if (exists.Items.length > 0) {
    await aiusage.update({
      Key: {
        id: exists.Items[0].id,
      },
      UpdateExpression: `SET promptTokensUsed = promptTokensUsed + :promptTokensUsed, completionTokensUsed = completionTokensUsed + :completionTokensUsed`,
      ExpressionAttributeValues: {
        ':promptTokensUsed': promptTokensUsed,
        ':completionTokensUsed': completionTokensUsed,
      },
    });
    return;
  }

  await aiusage.put({
    id: nanoid(),
    resource_id: compositeKey,
    promptTokensUsed,
    completionTokensUsed,
    aiModel,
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
  const connection = await connections.get({ resource_id: connectionId });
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

export async function updateWorkspaceAndUserAiUsage({
  userId,
  workspaceId,
  aiModel,
  tokensUsed,
}: UpdateBothAiProps): Promise<void> {
  await Promise.all([
    insertOrUpdateUsage({
      id: userId,
      resourceType: 'users',
      tokensUsed,
      aiModel,
    }),
    workspaceId != null
      ? insertOrUpdateUsage({
          id: workspaceId,
          resourceType: 'workspaces',
          tokensUsed,
          aiModel,
        })
      : null,
  ]);
}
