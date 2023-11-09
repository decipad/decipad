import path from 'path';
import fs from 'fs';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import handle from '../handle';
import { debug } from '../../debug';

export const handler = handle(async (event: APIGatewayProxyEventV2) => {
  if (event.rawPath === '/monday-app-association.json') {
    const filePath = path.join(
      __dirname,
      '..',
      '..',
      '..',
      '..',
      '..',
      'apps',
      'frontend',
      'public',
      'third-parties',
      'monday-app-association.json'
    );

    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(JSON.parse(data)),
      };
    } catch (error) {
      debug(error);
      return {
        statusCode: 500,
        body: `Error reading JSON file: ${error}\n${__dirname}`,
      };
    }
  }

  return {
    statusCode: 404,
    body: 'JSON file not found',
  };
});
