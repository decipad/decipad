import { limits } from '@decipad/backend-config';
import {
  ResourceUsageRecord,
  StorageSubtypes,
  ResourceConsumer,
} from '@decipad/backendtypes';
import { ResourceTypes } from '@decipad/graphqlserver-types';
import tables, { incrementTableField } from '@decipad/tables';

export const PROMPT_TOKENS_USED = 'promptTokensUsed';
export const COMPLETION_TOKENS_USED = 'completionTokensUsed';
export const GPT_MODEL = 'gpt-4-1106-preview';

const CONSUMPTION = 'consumption';
const QUOTA_LIMIT = 'quotaLimit';

export type ResourceKeyParams = {
  consumer: ResourceConsumer;
  consumerId: string;
  resource: ResourceTypes;
  subType: string;
  field?: string;
};

// /resource_type/sub_type/field_name/[users/workspaces]/id
export function getResourceUsageKey({
  resource,
  subType,
  field,
  consumer,
  consumerId,
}: ResourceKeyParams): string {
  return `${resource}/${subType}/${field ?? 'null'}/${consumer}/${consumerId}`;
}

type ValuesFromRecord<T> = T extends Record<string, infer R> ? R : never;

type UpdateAiProps = {
  consumerType: 'users' | 'workspaces';
  consumerId: string;
  aiModel: 'gpt-4-1106-preview';
  tokensUsed: {
    promptTokensUsed: number;
    completionTokensUsed: number;
  };
  quotaLimit?: number;
};

type UpdateBothAiProps = {
  userId: string;
  workspaceId?: string;
  aiModel: 'gpt-4-1106-preview';
  tokensUsed: {
    promptTokensUsed: number;
    completionTokensUsed: number;
  };
  quotaLimit?: number;
};

export async function upsertAiUsage({
  consumerType,
  consumerId,
  aiModel,
  tokensUsed,
  quotaLimit,
}: UpdateAiProps): Promise<void> {
  const { resourceusages } = await tables();
  const { promptTokensUsed, completionTokensUsed } = tokensUsed;

  const promptCompositeKey = getResourceUsageKey({
    resource: 'openai',
    subType: aiModel,
    field: PROMPT_TOKENS_USED,
    consumer: consumerType,
    consumerId,
  });

  const promptTokenUsedExists = await resourceusages.get({
    id: promptCompositeKey,
  });

  if (promptTokenUsedExists) {
    incrementTableField(
      resourceusages,
      promptCompositeKey,
      CONSUMPTION,
      promptTokensUsed
    );

    if (quotaLimit) {
      await resourceusages.put({
        id: promptCompositeKey,
        consumption: promptTokenUsedExists.consumption + promptTokensUsed,
        [QUOTA_LIMIT]: quotaLimit,
      });
    }
  } else {
    await resourceusages.put({
      id: promptCompositeKey,
      consumption: promptTokensUsed,
      ...(quotaLimit && { [QUOTA_LIMIT]: quotaLimit }),
    });
  }

  const completionCompositeKey = getResourceUsageKey({
    resource: 'openai',
    subType: aiModel,
    field: COMPLETION_TOKENS_USED,
    consumer: consumerType,
    consumerId,
  });

  const completionTokensUsedExists = await resourceusages.get({
    id: completionCompositeKey,
  });

  if (completionTokensUsedExists) {
    incrementTableField(
      resourceusages,
      completionCompositeKey,
      CONSUMPTION,
      promptTokensUsed
    );

    if (quotaLimit) {
      await resourceusages.put({
        id: completionCompositeKey,
        consumption: completionTokensUsedExists.consumption + promptTokensUsed,
        [QUOTA_LIMIT]: quotaLimit,
      });
    }
  } else {
    await resourceusages.put({
      id: completionCompositeKey,
      consumption: completionTokensUsed,
      ...(quotaLimit && { [QUOTA_LIMIT]: quotaLimit }),
    });
  }
}

/**
 * Internal function that managed inserting or updating,
 * onto resourceusage table.
 */
async function upsertResource(
  keyParams: ResourceKeyParams,
  consumption: number
): Promise<void> {
  const data = await tables();
  const id = getResourceUsageKey(keyParams);
  const resource = await data.resourceusages.get({ id });

  if (resource == null) {
    await data.resourceusages.put({
      id,
      consumption,
    });
    return;
  }

  incrementTableField(data.resourceusages, id, CONSUMPTION, consumption);
}

/**
 * Outward facing function to upsert (update/insert) storage usage.
 * Updates the storage usage for the workspace, dependant on fileType.
 *
 * Using the `resourceusage` DB table.
 */
export async function upsertStorageUsage(
  type: ValuesFromRecord<typeof StorageSubtypes>,
  workspaceId: string,
  usage: number
): Promise<void> {
  return upsertResource(
    {
      consumer: 'workspaces',
      consumerId: workspaceId,
      resource: 'storage',
      subType: type,
    },
    usage
  );
}

export async function updateWorkspaceAndUserResourceUsage({
  userId,
  workspaceId,
  aiModel,
  tokensUsed,
  quotaLimit,
}: UpdateBothAiProps): Promise<void> {
  await Promise.all([
    upsertAiUsage({
      consumerType: 'users',
      consumerId: userId,
      tokensUsed,
      aiModel,
      quotaLimit,
    }),
    workspaceId != null
      ? upsertAiUsage({
          consumerType: 'workspaces',
          consumerId: workspaceId,
          tokensUsed,
          aiModel,
          quotaLimit,
        })
      : null,
  ]);
}

export async function getResources(
  keys: Array<ResourceKeyParams>
): Promise<Array<ResourceUsageRecord | undefined>> {
  const { resourceusages } = await tables();
  const ids = keys.map(getResourceUsageKey);
  return resourceusages.batchGet(ids);
}

async function isPremiumWorkspace(workspaceId: string): Promise<boolean> {
  const { workspaces } = await tables();
  const workspace = await workspaces.get({ id: workspaceId });
  return Boolean(workspace?.isPremium);
}

async function getWorkspaceTokensUsed(workspaceId: string): Promise<number> {
  const [promptTokens, completionTokens] = await getResources([
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: PROMPT_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId ?? '',
    },
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: COMPLETION_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId ?? '',
    },
  ]);

  const workspaceTotalTokensUsed =
    (promptTokens?.consumption ?? 0) + (completionTokens?.consumption ?? 0);

  return workspaceTotalTokensUsed;
}

export async function getWorkspaceAiLimit(
  workspaceId: string
): Promise<number> {
  // Gettings prompt tokens purely to get the `quotaLimit`
  const [promptTokens] = await getResources([
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: PROMPT_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId ?? '',
    },
  ]);

  const isPremium = await isPremiumWorkspace(workspaceId);

  if (promptTokens == null || promptTokens.quotaLimit == null) {
    if (isPremium) {
      return limits().openAiTokensLimit.pro;
    }
    return limits().openAiTokensLimit.free;
  }

  return promptTokens.quotaLimit * limits().tokensToCredits;
}

export async function hasWorkspaceUsedAllCredits(
  workspaceId: string
): Promise<boolean> {
  const [tokensUsed, workspaceLimit] = await Promise.all([
    getWorkspaceTokensUsed(workspaceId),
    getWorkspaceAiLimit(workspaceId),
  ]);

  return tokensUsed > workspaceLimit;
}
