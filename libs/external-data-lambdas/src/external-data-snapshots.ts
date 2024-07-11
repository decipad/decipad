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

// We could potentially increase this for premium users.
const MAX_SNAPSHOT_NUMBER = 5;

/**
 * @returns all the external data snapshots from the table,
 * sorted by data (newest first), so you can check `.at(0)`, to get,
 * the latest snapshot.
 */
async function getSortedExternalDataSnapshotRecords(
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
  externalDataId: string
): Promise<void> {
  const { buckets, ...config } = s3Config();
  const s3 = new S3Client(config);
  const data = await tables();

  const externalDataSnapshots = await getSortedExternalDataSnapshotRecords(
    externalDataId
  );

  if (externalDataSnapshots.length <= MAX_SNAPSHOT_NUMBER) {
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
  snapshot: Buffer
): Promise<void> {
  await maybeDeleteOldestSnapshot(externalDataId);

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
    resource_uri: externalDataS3Key,
    createdAt: snapshotCreationTime,
  });
}

/**
 * Retrieves the data from the latest saved snapshot.
 * It is possible that there isn't any saved snapshot, although this is fairly unlikely.
 */
export async function getLatestExternalDataSnapshot(
  externalDataId: string
): Promise<Buffer | undefined> {
  const externalDataSnapshots = await getSortedExternalDataSnapshotRecords(
    externalDataId
  );
  const latestSource = externalDataSnapshots.at(0);

  // We couldn't find any snapshot from this external data.
  // This can mean it never got saved, or got cleaned up.
  if (latestSource == null) {
    return undefined;
  }

  return getDataFromS3(latestSource.resource_uri);
}
