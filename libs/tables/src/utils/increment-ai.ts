import {
  DataTable,
  ResourceUsageRecord,
  TableRecordBase,
} from '@decipad/backendtypes';
import { tables } from '../tables';

type tokensUsedProps = {
  promptTokensUsed: number;
  completionTokensUsed: number;
};

type UpdateAiProps = {
  consumerType: 'users' | 'workspaces';
  consumerId: string;
  aiModel: string;
  tokensUsed: tokensUsedProps;
};

type UpdateBothAiProps = {
  userId: string;
  workspaceId?: string;
  aiModel: string;
  tokensUsed: tokensUsedProps;
};

type KeyParams = {
  resource: 'openai';
  subType: string; // AI-model
  field: string; // completionTokensUsed | promptTokensUsed
  consumer: 'users' | 'workspaces';
  consumerId: string;
};

// /resource_type/sub_type/field_name/[users/workspaces]/id
export function getKey({
  resource,
  subType,
  field,
  consumer,
  consumerId,
}: KeyParams): string {
  return `${resource}/${subType}/${field}/${consumer}/${consumerId}`;
}

async function incrementResource<T extends TableRecordBase>(
  table: DataTable<T>,
  id: string,
  consumption: number
): Promise<void> {
  await table.update({
    Key: {
      id,
    } as Partial<T>,
    UpdateExpression: 'SET consumption = consumption + :consumption',
    ExpressionAttributeValues: {
      ':consumption': consumption,
    },
  });
}

export const PROMPT_TOKENS_USED = 'promptTokensUsed';
export const COMPLETION_TOKENS_USED = 'completionTokensUsed';

export async function insertOrUpdateUsage({
  consumerType,
  consumerId,
  aiModel,
  tokensUsed,
}: UpdateAiProps): Promise<void> {
  const { resourceusages } = await tables();
  const { promptTokensUsed, completionTokensUsed } = tokensUsed;

  const compositeKey = getKey({
    resource: 'openai',
    subType: aiModel,
    field: PROMPT_TOKENS_USED,
    consumer: consumerType,
    consumerId,
  });

  const promptTokenUsedExists = await resourceusages.query({
    KeyConditionExpression: 'id = :id',
    ExpressionAttributeValues: {
      ':id': compositeKey,
    },
  });

  if (promptTokenUsedExists.Items.length > 0) {
    incrementResource(resourceusages, compositeKey, promptTokensUsed);
  } else {
    await resourceusages.put({
      id: compositeKey,
      consumption: promptTokensUsed,
    });
  }

  const completionCompositeKey = getKey({
    resource: 'openai',
    subType: aiModel,
    field: COMPLETION_TOKENS_USED,
    consumer: consumerType,
    consumerId,
  });
  const completionTokensUsedExists = await resourceusages.query({
    KeyConditionExpression: 'id = :id',
    ExpressionAttributeValues: {
      ':id': completionCompositeKey,
    },
  });

  if (completionTokensUsedExists.Items.length > 0) {
    incrementResource(resourceusages, completionCompositeKey, promptTokensUsed);
  } else {
    await resourceusages.put({
      id: compositeKey,
      consumption: completionTokensUsed,
    });
  }
}

export async function getResource(
  params: KeyParams
): Promise<ResourceUsageRecord | undefined> {
  const { resourceusages } = await tables();
  const id = getKey(params);
  return resourceusages.get({ id });
}

export async function updateWorkspaceAndUserResourceUsage({
  userId,
  workspaceId,
  aiModel,
  tokensUsed,
}: UpdateBothAiProps): Promise<void> {
  await Promise.all([
    insertOrUpdateUsage({
      consumerType: 'users',
      consumerId: userId,
      tokensUsed,
      aiModel,
    }),
    workspaceId != null
      ? insertOrUpdateUsage({
          consumerType: 'workspaces',
          consumerId: workspaceId,
          tokensUsed,
          aiModel,
        })
      : null,
  ]);
}
