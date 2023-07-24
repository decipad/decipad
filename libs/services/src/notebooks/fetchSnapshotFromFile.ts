import {
  type S3ClientConfig,
  S3Client,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { s3 as s3Config } from '@decipad/config';

export const fetchSnapshotFromFile = async (
  path: string
): Promise<Buffer | undefined> => {
  const { buckets, ...config } = s3Config();
  const options: S3ClientConfig = {
    ...config,
    // @ts-expect-error Architect uses env name testing instead of the conventional test
    tls: process.env.NODE_ENV !== 'testing',
    forcePathStyle: true,
  };

  const Bucket = buckets.pads;
  const s3 = new S3Client(options);

  const command = new GetObjectCommand({
    Bucket,
    Key: path,
  });
  const { Body: body } = await s3.send(command);
  if (!body) {
    return undefined;
  }
  if (typeof body === 'string') {
    return Buffer.from(body, 'base64');
  }
  if (Buffer.isBuffer(body)) {
    return body;
  }

  throw new Error(`unexpected s3 response body type: ${body}`);
};
