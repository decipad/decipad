import path from 'path';
import fs from 'fs';
import handle from '../handle';

export const handler = handle(async (event) => {
  if (event.rawPath === '/get-monday-app-association.json') {
    const filePath = path.join(
      __dirname,
      'apps/frontend/public/monday-app-association.json'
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
    } catch (err) {
      return {
        statusCode: 500,
        body: 'Error reading JSON file',
      };
    }
  }

  return {
    statusCode: 404,
    body: 'JSON file not found',
  };
});
