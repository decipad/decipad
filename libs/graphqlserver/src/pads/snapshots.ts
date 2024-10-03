import { resource } from '@decipad/backend-resources';
import { indexNotebook } from '@decipad/backend-search';
import { timestamp } from '@decipad/backend-utils';
import type { ID } from '@decipad/backendtypes';
import {
  ELEMENT_INTEGRATION,
  ELEMENT_TAB,
  IntegrationTypes,
  type RootDocument,
} from '@decipad/editor-types';
import type {
  GraphqlContext,
  MutationResolvers,
} from '@decipad/graphqlserver-types';
import { backup, currentEpoque } from '@decipad/notebook-maintenance';
import { externaldata } from '@decipad/services';
import { snapshot, storeSnapshotDataAsFile } from '@decipad/services/notebooks';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import stringify from 'json-stringify-safe';
import { nanoid } from 'nanoid';
import { snapshotFilePath } from './snapshotFilePath';

const MAX_DATA_SIZE_BYTES = 100_000;

const notebooks = resource('notebook');

//
function getExternalDataIdFromUrl(stringUrl: string): string | undefined {
  try {
    const url = new URL(stringUrl);

    // http://localhost:3000/api/externaldata/{id}/data
    // pathname = /api/externaldata/{id}/data

    return url.pathname.split('/').at(3);
  } catch (e) {
    return undefined;
  }
}

function publishExternalData(doc: RootDocument): Array<string> {
  const integrationBlocks: Array<IntegrationTypes.IntegrationBlock> = [];
  for (const tab of doc.children) {
    if (tab.type !== ELEMENT_TAB) {
      continue;
    }

    for (const tabChildren of tab.children) {
      if (tabChildren.type !== ELEMENT_INTEGRATION) {
        continue;
      }

      integrationBlocks.push(tabChildren);
    }
  }

  const externalDataIds: Array<string> = [];

  for (const integration of integrationBlocks) {
    switch (integration.integrationType.type) {
      case 'csv':
      case 'mysql':
      case 'codeconnection':
        continue;

      case 'notion': {
        const url = getExternalDataIdFromUrl(
          integration.integrationType.notionUrl
        );
        if (url == null) {
          continue;
        }
        externalDataIds.push(url);
        break;
      }
      case 'gsheets': {
        const url = getExternalDataIdFromUrl(
          integration.integrationType.spreadsheetUrl
        );
        if (url == null) {
          continue;
        }
        externalDataIds.push(url);
        break;
      }
    }
  }

  return externalDataIds;
}

export const createOrUpdateSnapshot: MutationResolvers['createOrUpdateSnapshot'] =
  async (
    _,
    {
      params: { notebookId, snapshotName, remoteState, forceSearchIndexUpdate },
    },
    context
  ) => {
    await notebooks.expectAuthorizedForGraphql({
      context,
      recordId: notebookId,
      minimumPermissionType: 'WRITE',
    });

    const data = await tables();
    const pad = await data.pads.get({ id: notebookId });

    if (!pad) {
      throw Boom.notFound('Notebook not found');
    }

    let [existingSnapshot] = (
      await data.docsyncsnapshots.query({
        IndexName: 'byDocsyncId',
        KeyConditionExpression: 'docsync_id = :docsync_id',
        FilterExpression: 'snapshotName = :name ',
        ExpressionAttributeValues: {
          ':docsync_id': notebookId,
          ':name': snapshotName,
        },
      })
    ).Items;

    const snapshotData = await snapshot(notebookId, remoteState);

    if (!existingSnapshot) {
      existingSnapshot = {
        id: nanoid(),
        createdAt: timestamp(),
        updatedAt: timestamp(),
        docsync_id: notebookId,
        snapshotName,
        version: snapshotData.version,
      };
    } else {
      delete existingSnapshot.data;
      existingSnapshot.version = snapshotData.version;
      existingSnapshot.updatedAt = timestamp();
    }

    if (snapshotData.data.length > MAX_DATA_SIZE_BYTES) {
      const path = snapshotFilePath(notebookId, snapshotName);
      await storeSnapshotDataAsFile(path, snapshotData.data);
      existingSnapshot.data_file_path = path;
    } else {
      existingSnapshot.data = snapshotData.data.toString('base64');
    }

    await data.docsyncsnapshots.put(existingSnapshot);

    //
    // Look for all the externaldata's used in the notebook,
    // And set them as published
    //

    const notebookExternalDataIds = publishExternalData(snapshotData.value);
    await Promise.all(
      notebookExternalDataIds.map((id) =>
        externaldata.setSnapshotsAsPublished(id, existingSnapshot.id)
      )
    );

    if (pad.isTemplate && forceSearchIndexUpdate) {
      await indexNotebook(pad, stringify(snapshotData.value));
    }

    return true;
  };

export const createSnapshot = async (
  _: unknown,
  { notebookId }: { notebookId: ID },
  context: GraphqlContext
): Promise<boolean> => {
  await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: notebookId,
    minimumPermissionType: 'WRITE',
  });

  const data = await tables();
  const pad = await data.pads.get({ id: notebookId });

  if (!pad) {
    throw Boom.notFound('Notebook not found');
  }

  await backup(currentEpoque(), notebookId);

  return true;
};

export const getSnapshots = async ({ notebookId }: { notebookId: ID }) => {
  const data = await tables();
  const snapshots = (
    await data.docsyncsnapshots.query({
      IndexName: 'byDocsyncId',
      KeyConditionExpression: 'docsync_id = :docsync_id',
      FilterExpression: 'isBackup <> :backup',
      ExpressionAttributeValues: {
        ':docsync_id': notebookId,
        ':backup': true,
      },
    })
  ).Items;

  // we need to convert dates into ms again
  return snapshots.map((ss) => ({
    ...ss,
    updatedAt: ss.updatedAt * 1000,
  }));
};
