import { getAuthenticatedUser } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import Boom from '@hapi/boom';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import handle from '../handle';
import { s3 as s3Config } from '@decipad/backend-config';

const notebooks = resource('notebook');

export const handler = handle(async (event) => {
  const padId = event.pathParameters?.padid;
  if (!padId) {
    throw Boom.notAcceptable('missing parameters');
  }
  const user = await getAuthenticatedUser(event);
  console.log(JSON.stringify(event.headers, null, 2));

  // Check that the user is authorised to access this pad
  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

  const { body: requestBodyRaw } = event;
  let requestBodyString: string;

  if (event.isBase64Encoded && requestBodyRaw) {
    requestBodyString = Buffer.from(requestBodyRaw, 'base64').toString('utf8');
  } else if (requestBodyRaw) {
    requestBodyString = requestBodyRaw;
  } else {
    throw Boom.notFound(`Missing request body`);
  }
  let document;
  try {
    document = JSON.parse(requestBodyString);
  } catch (e) {
    throw Boom.internal('Request body not valid JSON.');
  }

  // save to S3
  const { buckets, ...config } = s3Config();
  const Bucket = buckets.padBackups;
  const s3 = new S3Client(config);

  const key = `${padId}_${new Date().toISOString()}`;
  console.log('key', key);
  const command = new PutObjectCommand({
    Bucket,
    Key: key,
    Body: requestBodyString,
    ContentType: 'application/x-deci-snapshot',
  });
  await s3.send(command);

  return {
    statusCode: 200,
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({ key, document: document }),
  };
});
