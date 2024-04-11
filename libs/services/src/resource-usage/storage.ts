import { allPages, tables } from '@decipad/tables';
import type { ResourceTrackerInserter } from './types';
import { getWorkspaceNotebooks } from '../notebooks';
import * as subscriptions from '../subscriptions';
import { limits } from '@decipad/backend-config';
import { getDefined } from '@decipad/utils';
import type { StorageSubtypes } from '@decipad/backendtypes';
import { getKey, upsertResourceUsage } from './common';
import { paymentRequired } from '@hapi/boom';

// TODO: could actually paginate,
// for now its not a problem though
const MAX_ITEMS = 10000;

const MEGABYTE = 1_000_000;

type StorageConsumption = { type: StorageSubtypes; consumption: number };

export class StorageTracker
  implements ResourceTrackerInserter<StorageSubtypes, StorageConsumption>
{
  async getUsage(workspaceId: string): Promise<number> {
    const data = await tables();

    const pads = await getWorkspaceNotebooks({
      workspaceId,
      page: { maxItems: MAX_ITEMS },
    });

    const padIds = pads.items.flat().map((r) => r.id);

    const padAttachmentSizes = await Promise.all(
      padIds.map(async (id) => {
        const attachmentPages = allPages(data.fileattachments, {
          IndexName: 'byResource',
          KeyConditionExpression: 'resource_uri = :resource_uri',
          ProjectionExpression: 'filesize, toBeDeleted',
          ExpressionAttributeValues: {
            ':resource_uri': `/pads/${id}`,
          },
        });

        let counter = 0;
        for await (const record of attachmentPages) {
          if (record == null || record.toBeDeleted != null) {
            continue;
          }

          counter += record.filesize;
        }

        return counter;
      })
    );

    const totalAttachmentsSizes = padAttachmentSizes.reduce((n, c) => n + c, 0);

    return totalAttachmentsSizes / MEGABYTE;
  }

  async getLimit(workspaceId: string): Promise<number> {
    const [subscription, isPremium] = await Promise.all([
      subscriptions.getWsSubscription(workspaceId),
      subscriptions.isPremiumWorkspace(workspaceId),
    ]);

    if (subscription == null) {
      const plan = isPremium ? 'pro' : 'free';
      return limits().storage[plan];
    }

    return getDefined(subscription.storage);
  }

  async hasReachedLimit(workspaceId: string): Promise<boolean> {
    const [workspaceUsage, workspaceLimit] = await Promise.all([
      this.getUsage(workspaceId),
      this.getLimit(workspaceId),
    ]);

    return workspaceUsage >= workspaceLimit;
  }

  async upsert(
    workspaceId: string,
    field: StorageSubtypes,
    consumption: number
  ): Promise<void> {
    const key = getKey(`storage/${field}/null/workspaces`, workspaceId);

    if (await this.hasReachedLimit(workspaceId)) {
      throw paymentRequired('Reached limit on storage');
    }

    await upsertResourceUsage(key, consumption);
  }

  async updateWorkspaceAndUser(props: {
    workspaceId?: string;
    userId?: string;
    padId?: string;
    usage?: StorageConsumption;
  }): Promise<void> {
    if (props.usage == null) {
      return;
    }

    const updates: Array<Promise<void>> = [];

    if (props.workspaceId) {
      updates.push(
        upsertResourceUsage(
          getKey(
            `storage/${props.usage.type}/null/workspaces`,
            props.workspaceId
          ),
          props.usage.consumption
        )
      );
    }

    if (props.userId) {
      updates.push(
        upsertResourceUsage(
          getKey(`storage/${props.usage.type}/null/users`, props.userId),
          props.usage.consumption
        )
      );
    }

    if (props.padId) {
      updates.push(
        upsertResourceUsage(
          getKey(`storage/${props.usage.type}/null/pads`, props.padId),
          props.usage.consumption
        )
      );
    }

    await Promise.all(updates);
  }
}
