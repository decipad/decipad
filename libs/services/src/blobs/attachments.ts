import { S3, S3ClientConfig, GetObjectCommand } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { CreateAttachmentFormResult } from '@decipad/backendtypes';
// eslint-disable-next-line import/no-extraneous-dependencies
import { nanoid } from 'nanoid';
import { s3 as s3Config, app as appConfig } from '@decipad/config';

const { buckets, ...config } = s3Config();
const options: S3ClientConfig = {
  ...config,
  // @ts-expect-error Architect uses env name testing instead of the conventional test
  sslEnabled: process.env.NODE_ENV !== 'testing',
  s3ForcePathStyle: true,
  signatureVersion: 'v4',
};

const Bucket = buckets.attachments;
const s3 = new S3(options);

const {
  limits: {
    maxAttachmentSize,
    maxAttachmentUploadTokenExpirationSeconds,
    maxAttachmentDownloadTokenExpirationSeconds,
  },
} = appConfig();

export async function getCreateAttachmentForm(
  padId: string,
  fileName: string,
  fileType: string
): Promise<CreateAttachmentFormResult> {
  const Key = `pads/${padId}/${fileName}/${nanoid()}`;
  const data = await createPresignedPost(s3, {
    Bucket,
    Key,
    Fields: {
      Key,
      'Content-Type': fileType,
    },

    Expires: maxAttachmentUploadTokenExpirationSeconds,
    Conditions: [['content-length-range', 0, maxAttachmentSize]],
  });
  return {
    ...data,
    fileName: Key,
    fileType,
  };
}

export async function getSize(fileName: string): Promise<number> {
  return new Promise((resolve, reject) => {
    try {
      s3.headObject(
        {
          Bucket,
          Key: fileName,
        },
        (err, data) => {
          if (err) {
            reject(err);
            return;
          }
          if (!data) {
            throw new Error(`Attachment file with name ${fileName} not found`);
          }
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          resolve(data.ContentLength!);
        }
      );
    } catch (err) {
      reject(err);
    }
  });
}

export async function getURL(fileName: string): Promise<string> {
  if (fileName.startsWith('/')) {
    fileName = fileName.substring(1);
  }
  return getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket,
      Key: fileName,
    }),
    {
      expiresIn: maxAttachmentDownloadTokenExpirationSeconds,
    }
  );
}

export async function remove(fileName: string) {
  if (fileName.startsWith('/')) {
    fileName = fileName.substring(1);
  }

  await s3.deleteObject({
    Bucket,
    Key: fileName,
  });
}
