import { limits } from '@decipad/backend-config';
import {
  ResourceUsageRecord,
  AiResourceUsageKeyWithoutID,
  StorageResourceUsageKeyWithoutID,
  ResourceUsageKeys,
  StorageSubtypes,
  AiFields,
} from '@decipad/backendtypes';
import tables, { incrementTableField, timestamp } from '@decipad/tables';
import * as subscriptions from '../subscriptions';
import { ResourceTypes } from '@decipad/graphqlserver-types';
import { getDefined } from '@decipad/utils';

export const PROMPT_TOKENS_USED = 'promptTokensUsed';
export const COMPLETION_TOKENS_USED = 'completionTokensUsed';
export const GPT_MODEL = 'gpt-4-1106-preview';

const CONSUMPTION = 'consumption';

// ============================================================
// Private methods.
//
// Use within this file.
// ============================================================

/**
 * Gives you amazing autocomplete, and adds the consumerID
 * onto the end of the key to make it valid.
 */
function getKey<
  T extends AiResourceUsageKeyWithoutID | StorageResourceUsageKeyWithoutID
>(key: T, consumerId: string): ResourceUsageKeys {
  return `${key}/${consumerId}`;
}

/**
 * Helper function, mostly to insert `undefined` type into
 * return value to force checks.
 */
async function getResourceUsageRecord(
  ...keys: Array<ResourceUsageKeys>
): Promise<Array<ResourceUsageRecord | undefined>> {
  const data = await tables();
  return data.resourceusages.batchGet(keys);
}

async function upsertResourceUsage(
  key: ResourceUsageKeys,
  consumption: number
): Promise<void> {
  const data = await tables();

  const usage = await data.resourceusages.get({ id: key });
  if (usage == null) {
    await data.resourceusages.put({
      id: key,
      consumption,
    });
    return;
  }

  await incrementTableField(data.resourceusages, key, CONSUMPTION, consumption);
}

// ============================================================
// Public methods.
//
// To be used by other parts of the code.
// ============================================================

/**
 * Returns the storage used by a workspace in megabytes.
 */
export async function getStorageUsage(workspaceId: string): Promise<number> {
  const filesKey = getKey('/storage/files/null/workspaces', workspaceId);
  const imageKey = getKey('/storage/images/null/workspaces', workspaceId);

  const [filesStorage, imagesStorage] = await getResourceUsageRecord(
    filesKey,
    imageKey
  );

  let storageUsed = 0;

  if (filesStorage != null) {
    storageUsed += filesStorage.consumption;
  }

  if (imagesStorage != null) {
    storageUsed += imagesStorage.consumption;
  }

  return storageUsed;
}

/**
 * Updates/Inserts consumption value for storage usage.
 */
export async function upsertStorage(
  workspaceId: string,
  subtype: StorageSubtypes,
  consumption: number
): Promise<void> {
  const storageKey = getKey(`/storage/${subtype}/null/workspaces`, workspaceId);

  await upsertResourceUsage(storageKey, consumption);
}

/**
 * Returns the amount of credits (NOT tokens), used by a workspace.
 */
export async function getAiUsage(workspaceId: string): Promise<number> {
  const promptTokensKey = getKey(
    '/openai/gpt-4-1106-preview/promptTokensUsed/workspaces',
    workspaceId
  );

  const completionTokensKey = getKey(
    '/openai/gpt-4-1106-preview/completionTokensUsed/workspaces',
    workspaceId
  );

  const [promptTokens, completionTokens] = await getResourceUsageRecord(
    promptTokensKey,
    completionTokensKey
  );

  let storageUsed = 0;

  if (promptTokens != null) {
    storageUsed += promptTokens.consumption;
  }

  if (completionTokens != null) {
    storageUsed += completionTokens.consumption;
  }

  return storageUsed / limits().tokensToCredits;
}

/**
 * Updates/Inserts consumption value for ai usage.
 */
export async function upsertAi(
  workspaceId: string,
  field: AiFields,
  consumption: number
): Promise<void> {
  const storageKey = getKey(
    `/openai/gpt-4-1106-preview/${field}/workspaces`,
    workspaceId
  );

  await upsertResourceUsage(storageKey, consumption);
}

/**
 * Convenience function to return all resource usages for a workspace.
 */
export async function getUsage(
  workspaceId: string
): Promise<Record<ResourceTypes, number>> {
  const [openai, storage] = await Promise.all([
    getAiUsage(workspaceId),
    getStorageUsage(workspaceId),
  ]);

  return {
    openai,
    storage,
  };
}

/**
 * Gives you all the resource usages a workspace has.
 *
 * `openai` is our AI usage (In credits. @see limits().tokensToCredits)
 * `storage` for file/image storage (In megabytes)
 */
export async function getLimit(
  workspaceId: string
): Promise<Record<ResourceTypes, number>> {
  const [subscription, isPremium] = await Promise.all([
    subscriptions.getWsSubscription(workspaceId),
    subscriptions.isPremiumWorkspace(workspaceId),
  ]);

  if (subscription == null) {
    const plan = isPremium ? 'pro' : 'free';
    return {
      openai: limits().openAiTokensLimit[plan],
      storage: limits().storage[plan],
    };
  }

  return {
    openai: getDefined(subscription.credits),
    storage: getDefined(subscription.storage),
  };
}

/**
 * Given a resource, return if the workspace has exceeded its limit.
 */
export async function hasReachedLimit(
  resource: ResourceTypes,
  workspaceId: string
): Promise<boolean> {
  const [workspaceUsage, workspaceLimit] = await Promise.all([
    getUsage(workspaceId),
    getLimit(workspaceId),
  ]);

  return workspaceUsage[resource] >= workspaceLimit[resource];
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
