import { PutObjectCommand, S3Client, S3ClientConfig } from '@aws-sdk/client-s3';
import { s3 as s3Config } from '@decipad/config';

export const storeSnapshotDataAsFile = async (
  path: string,
  data: Buffer
): Promise<void> => {
  const { buckets, ...config } = s3Config();
  const options: S3ClientConfig = {
    ...config,
    // @ts-expect-error Architect uses env name testing instead of the conventional test
    tls: process.env.NODE_ENV !== 'testing',
    forcePathStyle: true,
  };

  const Bucket = buckets.pads;
  const s3 = new S3Client(options);

  const command = new PutObjectCommand({
    Bucket,
    Key: path,
    Body: data,
    ContentType: 'application/x-deci-snapshot',
  });
  await s3.send(command);
};
