import { APIGatewayProxyEventV2 } from 'aws-lambda';
import handle from '../handle';
import { debug } from '../../debug';
import { s3 as s3Config } from '@decipad/backend-config';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { isReadableStream } from 'is-stream';

export const handler = handle(async (event: APIGatewayProxyEventV2) => {
  if (event.rawPath === '/monday-app-association.json') {
    // const filePath = path.join(
    //   __dirname,
    //   '..',
    //   '..',
    //   '..',
    //   '..',
    //   '..',
    //   'apps',
    //   'frontend',
    //   'public',
    //   'third-parties',
    //   'monday-app-association.json'
    // );
    const { buckets, ...config } = s3Config();
    const Bucket = 'decipad-staging-third-parties'; //buckets.thirdParties;
    const s3 = new S3Client(config);

    try {
      // const command = new GetObjectCommand({
      //   Bucket,
      //   Key: 'monday-app-association.json',
      // });
      const command = new GetObjectCommand({
        Bucket: 'decipad-staging-attachments',
        Key: 'pads/_65XZbJWBI7ZYdnPukq2x/pads/WcwqaoPRbPL7zmp79aeH1/image.png/5keltY4nnK1F4YARxnqvE/AE8zKzpzpG2b-d21Gj29h',
      });

      const result = await s3.send(command);
      const content = result.Body;
      if (isReadableStream(content)) {
        const readableContent = await content.transformToString('utf8');
        return {
          statusCode: 200,
          headers: {
            'Content-Type': 'application/json',
          },
          body: readableContent,
        };
      }
    } catch (error) {
      debug(error);
      return {
        statusCode: 500,
        body: `Error reading JSON file: ${error}`,
      };
    }
  }

  return {
    statusCode: 404,
    body: 'JSON file not found',
  };
});
