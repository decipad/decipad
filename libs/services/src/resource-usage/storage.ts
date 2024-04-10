import { allPages, tables } from '@decipad/tables';
import type { ResourceTracker } from './types';
import { getWorkspaceNotebooks } from '../notebooks';
import * as subscriptions from '../subscriptions';
import { limits } from '@decipad/backend-config';
import { getDefined } from '@decipad/utils';
import type { FileAttachmentRecord } from '@decipad/backendtypes';

// TODO: could actually paginate,
// for now its not a problem though
const MAX_ITEMS = 10000;

const MEGABYTE = 1_000_000;

export class StorageTracker implements ResourceTracker {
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
          ProjectionExpression: 'filesize',
          ExpressionAttributeValues: {
            ':resource_uri': `/pads/${id}`,
          },
        });

        const records: Array<FileAttachmentRecord> = [];
        for await (const record of attachmentPages) {
          if (record == null) {
            continue;
          }

          records.push(record);
        }

        return records.reduce((next, current) => current.filesize + next, 0);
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
}
