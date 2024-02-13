import { limits } from '@decipad/backend-config';
import {
  ResourceUsageRecord,
  StorageSubtypes,
  ResourceConsumer,
} from '@decipad/backendtypes';
import { ResourceTypes } from '@decipad/graphqlserver-types';
import tables, { incrementTableField, timestamp } from '@decipad/tables';
import * as subscriptions from '../subscriptions';
import { getDefined } from '@decipad/utils';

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

async function getWorkspaceTokensUsed(workspaceId: string): Promise<number> {
  const [promptTokens, completionTokens] = await getResources([
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: PROMPT_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId,
    },
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: COMPLETION_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId,
    },
  ]);

  const workspaceTotalTokensUsed =
    (promptTokens?.consumption ?? 0) + (completionTokens?.consumption ?? 0);

  return workspaceTotalTokensUsed;
}

/**
 * Returns the total number of Tokens, (not credits @see limits().tokensToCredits).
 * that a workspace has used up.
 */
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

  const wsPlan = await subscriptions.getWsSubscription(workspaceId);

  if (wsPlan == null) {
    const isPremium = await subscriptions.isPremiumWorkspace(workspaceId);
    return limits().openAiTokensLimit[isPremium ? 'pro' : 'free'];
  }

  if (promptTokens == null || promptTokens.quotaLimit == null) {
    return (
      getDefined(
        wsPlan.credits,
        'Credits should always be defined in a subscription'
      ) * limits().tokensToCredits
    );
  }

  //
  // Quota limits INCLUDES the plans existing tokens.
  // Example:
  //
  // User buys 500 credits (they are a free user with 250 free credits).
  //
  // QuotaLimit = 250 + 500 = 750.
  //
  return promptTokens.quotaLimit * limits().tokensToCredits;
}

/**
 * Looks for the WS Plan and QuotaLimits (from extra credits)
 * and determins if the WS has reached limits.
 *
 * @note WS = Workspace
 */
export async function hasWorkspaceUsedAllCredits(
  workspaceId: string
): Promise<boolean> {
  const [tokensUsed, workspaceLimit] = await Promise.all([
    getWorkspaceTokensUsed(workspaceId),
    getWorkspaceAiLimit(workspaceId),
  ]);

  return tokensUsed > workspaceLimit;
}

// ============================================================
// Resetting methods
//
// TODO: Post payments
//
// Currently, we just take the existing records in usage tables,
// and reset the count down to 0, but this means we have no past
// records from the user.
//
// We should have `completed` field in `resourceusage` where we
// `archive` the record.
// ============================================================

export async function resetQueryCount(workspaceId: string): Promise<void> {
  const data = await tables();

  const queryExecutionRecord = await data.workspacexecutedqueries.get({
    id: workspaceId,
  });

  if (queryExecutionRecord) {
    await data.workspacexecutedqueries.put({
      ...queryExecutionRecord,
      query_reset_date: timestamp(),
      queryCount: 0,
    });
  }
}

export async function resetAiUsage(workspaceId: string): Promise<void> {
  const data = await tables();

  const [promptTokens, completionTokens] = await getResources([
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: PROMPT_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId,
    },
    {
      resource: 'openai',
      subType: GPT_MODEL,
      field: COMPLETION_TOKENS_USED,
      consumer: 'workspaces',
      consumerId: workspaceId,
    },
  ]);

  if (promptTokens != null) {
    await data.resourceusages.put({
      ...promptTokens,
      consumption: 0,
    });
  }

  if (completionTokens != null) {
    await data.resourceusages.put({
      ...completionTokens,
      consumption: 0,
    });
  }
}
