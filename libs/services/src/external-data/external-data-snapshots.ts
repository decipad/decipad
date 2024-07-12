import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { s3 as s3Config } from '@decipad/backend-config';
import { ExternalDataSourceSnapshotRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import { nanoid } from 'nanoid';

/**
 * EXTERNAL DATA SNAPSHOTS
 *
 * What are they?
 *
 * When you request data from an external data as the owner of that external-data,
 * you will be able to request fresh data straight from the source.
 *
 * However, readers will not be able to (rightfully so), because they don't have access
 * to that external data.
 *
 * The solution, is to save snapshots of the external data as you go.
 * 1. The owner requests data from an external source.
 * 2. That data is captured and stored in S3 on our side.
 * 3. A readers opens a notebook and attempts to read the external data
 * 4. Instead of attempting to request the actual external source, we send them the
 *    latest up to data snapshot.
 *
 * Some considerations
 * - An external data could have multiple requests. (Metadata + real data for example).
 * - We save a max of 5, to avoid cluttering our S3 buckets with stale data.
 * - Upon deletion of the external data (graphql-side), we delete all snapshots.
 * - Currently, we don't count this as storage.
 */

// We could potentially increase this for premium users.
const MAX_SNAPSHOT_NUMBER = 5;

function getUrl(url: string | undefined): string {
  return url ?? 'null';
}

/**
 * @returns all the external data snapshots from the table,
 * sorted by data (newest first), so you can check `.at(0)`, to get,
 * the latest snapshot.
 */
async function getSortedExternalDataSnapshotRecords(
  externalDataId: string,
  url: string | undefined
): Promise<Array<ExternalDataSourceSnapshotRecord>> {
  const data = await tables();

  const { Items: externalDataSnapshots } =
    await data.externaldatasnapshots.query({
      IndexName: 'byExternalData',
      KeyConditionExpression:
        'external_data_id = :external_data_id AND external_data_url = :external_data_url',
      ExpressionAttributeValues: {
        ':external_data_id': externalDataId,
        ':external_data_url': getUrl(url),
      },
    });

  externalDataSnapshots.sort((a, b) => b.createdAt! - a.createdAt!);

  return externalDataSnapshots;
}

/**
 * @returns all the external data snapshots for an external data
 * for any URL.
 *
 * @see `getSortedExternalDataSnapshotRecords`, for a similar function.
 */
async function getAllSortedExternalDataRecords(
  externalDataId: string
): Promise<Array<ExternalDataSourceSnapshotRecord>> {
  const data = await tables();

  const { Items: externalDataSnapshots } =
    await data.externaldatasnapshots.query({
      IndexName: 'byExternalData',
      KeyConditionExpression: 'external_data_id = :external_data_id',
      ExpressionAttributeValues: {
        ':external_data_id': externalDataId,
      },
    });

  externalDataSnapshots.sort((a, b) => b.createdAt! - a.createdAt!);

  return externalDataSnapshots;
}

async function getDataFromS3(key: string): Promise<Buffer> {
  const { buckets, ...config } = s3Config();
  const s3 = new S3Client(config);

  const command = new GetObjectCommand({
    Bucket: buckets.externalDataSnapshots,
    Key: key,
  });

  const { Body } = await s3.send(command);

  if (Body == null) {
    throw Boom.badRequest('Could not find snapshot of the data.');
  }

  return Buffer.from(await Body.transformToByteArray());
}

async function maybeDeleteOldestSnapshot(
  externalDataId: string,
  url: string | undefined
): Promise<void> {
  const { buckets, ...config } = s3Config();
  const s3 = new S3Client(config);
  const data = await tables();

  const externalDataSnapshots = await getSortedExternalDataSnapshotRecords(
    externalDataId,
    url
  );

  if (externalDataSnapshots.length < MAX_SNAPSHOT_NUMBER) {
    return;
  }

  const oldestSnapshot =
    externalDataSnapshots[externalDataSnapshots.length - 1];

  const command = new DeleteObjectCommand({
    Bucket: buckets.externalDataSnapshots,
    Key: oldestSnapshot.resource_uri,
  });

  await s3.send(command);

  await data.externaldatasnapshots.delete({ id: oldestSnapshot.id });
}

/**
 * Save the data from requesting an external data.
 *
 * Whilst checking for n-number of previously saved items, so we
 * don't create a tone of stuff on S3.
 */
export async function saveData(
  externalDataId: string,
  url: string | undefined,
  snapshot: Buffer
): Promise<void> {
  await maybeDeleteOldestSnapshot(externalDataId, url);

  const { buckets, ...config } = s3Config();

  const data = await tables();
  const s3 = new S3Client(config);

  const snapshotCreationTime = Date.now();
  const externalDataSnapshotId = nanoid();
  const externalDataS3Key = `${externalDataSnapshotId}_${snapshotCreationTime}`;

  const command = new PutObjectCommand({
    Bucket: buckets.externalDataSnapshots,
    Key: externalDataS3Key,

    Body: snapshot,
  });

  await s3.send(command);

  await data.externaldatasnapshots.put({
    id: externalDataSnapshotId,
    external_data_id: externalDataId,
    external_data_url: getUrl(url),
    resource_uri: externalDataS3Key,
    createdAt: snapshotCreationTime,
  });
}

/**
 * Retrieves the data from the latest saved snapshot.
 * It is possible that there isn't any saved snapshot, although this is fairly unlikely.
 */
export async function getLatestExternalDataSnapshot(
  externalDataId: string,
  url: string | undefined
): Promise<Buffer | undefined> {
  const externalDataSnapshots = await getSortedExternalDataSnapshotRecords(
    externalDataId,
    url
  );
  const latestSource = externalDataSnapshots.at(0);

  // We couldn't find any snapshot from this external data.
  // This can mean it never got saved, or got cleaned up.
  if (latestSource == null) {
    return undefined;
  }

  return getDataFromS3(latestSource.resource_uri);
}

/**
 * @returns all the buffers (in descending creation time order), for a specific externalDataId + Url pair
 */
export async function getAllExternalDataSnapshots(
  externalDataId: string,
  url: string | undefined
): Promise<Array<Buffer>> {
  const externalDataSnapshots = await getSortedExternalDataSnapshotRecords(
    externalDataId,
    url
  );

  return Promise.all(
    externalDataSnapshots.map((s) => getDataFromS3(s.resource_uri))
  );
}

export async function deleteAllExternalDataSnapshots(
  externalDataId: string
): Promise<void> {
  const { buckets, ...config } = s3Config();
  const s3 = new S3Client(config);
  const data = await tables();

  const externalDataSnapshots = await getAllSortedExternalDataRecords(
    externalDataId
  );

  await Promise.all(
    externalDataSnapshots.map(async (s) => {
      const command = new DeleteObjectCommand({
        Bucket: buckets.externalDataSnapshots,
        Key: s.resource_uri,
      });

      await s3.send(command);
      await data.externaldatasnapshots.delete({ id: s.id });
    })
  );
}
