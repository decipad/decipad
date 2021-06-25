import S3 from 'aws-sdk/clients/s3';
import assert from 'assert';

const options = {
  endpoint:
    process.env.DECI_S3_ENDPOINT ||
    assert.fail('DECI_S3_ENDPOINT env var must be defined'),
  accessKeyId:
    process.env.DECI_S3_ACCESS_KEY_ID ||
    assert.fail('DECI_S3_ACCESS_KEY_ID env var must be defined'),
  secretAccessKey:
    process.env.DECI_S3_SECRET_ACCESS_KEY ||
    assert.fail('DECI_S3_SECRET_ACCESS_KEY env var must be defined'),
  sslEnabled: process.env.NODE_ENV === 'production',
  region: process.env.AWS_REGION || 'eu-west-2',
  s3ForcePathStyle: true,
  signatureVersion: 'v4',
};

const Bucket =
  process.env.DECI_S3_PADS_BUCKET ||
  assert.fail('DECI_S3_PADS_BUCKET env var must be defined');

const s3 = new S3(options);

export function put(id: ID, _body: string): Promise<URI> {
  const body = Buffer.from(_body, 'utf-8');
  const options = {
    Bucket,
    Key: encodeId(id),
    Body: body,
  };
  return s3
    .upload(options)
    .promise()
    .then((data) => data?.Location);
}

export function get(id: ID): Promise<string | null> {
  const options = {
    Bucket,
    Key: encodeId(id),
  };
  return s3
    .getObject(options)
    .promise()
    .catch((err) => {
      if (err.statusCode === 404) {
        return null;
      }
      throw err;
    })
    .then((data) => {
      return data?.Body ? data.Body.toString('utf-8') : null;
    });
}

export async function remove(id: ID): Promise<void> {
  await s3
    .deleteObject({
      Bucket,
      Key: encodeId(id),
    })
    .promise();
}

function encodeId(id: string): string {
  return encodeURIComponent(id);
}
