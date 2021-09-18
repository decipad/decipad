/* eslint-disable no-console */
import S3 from 'aws-sdk/clients/s3';
import { ID } from '@decipad/backendtypes';
import { s3 as s3Config } from '@decipad/config';

export function duplicate(
  oldId: ID,
  oldVersion: number,
  newId: ID
): Promise<void> {
  const [client, Bucket] = clientAndBucket();
  const CopySource = `/${Bucket}/${encodeId(oldId, oldVersion)}`;
  const newVersion = 1;
  const options = {
    Bucket,
    Key: encodeId(newId, newVersion),
    CopySource,
  };

  return client
    .copyObject(options)
    .promise()
    .catch((err) => {
      if (err.statusCode === 404 || err.statusCode === 403) {
        return null;
      }
      console.log(`Error duplicating pad content ${oldId}:`, err);
      throw err;
    })
    .then(() => undefined);
}

export function put(
  id: ID,
  version: number,
  content: string
): Promise<unknown> {
  const [client, Bucket] = clientAndBucket();
  const Body = Buffer.from(content, 'utf-8');
  const Key = encodeId(id, version);
  const options = {
    Bucket,
    Key,
    Body,
  };
  console.log(`BLOBS: saving version ${version} of ${id}`);
  return client
    .putObject(options)
    .promise()
    .catch((err) => {
      console.log(`Error putting ${id} in ${Bucket}:`, err);
      throw err;
    });
}

export function get(id: ID, version: number): Promise<string | null> {
  const [client, Bucket] = clientAndBucket();
  const options = {
    Bucket,
    Key: encodeId(id, version),
  };
  console.log(`BLOBS: getting version ${version} of ${id}`);
  return client
    .getObject(options)
    .promise()
    .catch((err) => {
      if (err.statusCode === 404 || err.statusCode === 403) {
        return null;
      }
      console.log(`Error getting ${id}:`, err);
      throw err;
    })
    .then((data) => {
      return data?.Body ? data.Body.toString('utf-8') : null;
    });
}

export async function remove(id: ID, version: number): Promise<void> {
  const [client, Bucket] = clientAndBucket();
  await client
    .deleteObject({
      Bucket,
      Key: encodeId(id, version),
    })
    .promise();
}

function encodeId(id: string, version: number): string {
  return encodeURIComponent([id, version.toString()].join(':'));
}

function clientAndBucket(): [S3, string] {
  const { buckets, ...config } = s3Config();
  const options = {
    ...config,
    sslEnabled: process.env.NODE_ENV !== 'testing',
    s3ForcePathStyle: true,
    signatureVersion: 'v4',
  };
  const Bucket = buckets.pads;
  return [new S3(options), Bucket];
}
