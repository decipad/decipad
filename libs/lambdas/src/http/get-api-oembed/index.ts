import { APIGatewayProxyResultV2 as HttpResponse } from 'aws-lambda';
import handle from '../handle';
import { tables } from '@decipad/tables';

export const handler = handle(async (req): Promise<HttpResponse> => {
  if (!req.queryStringParameters || !req.queryStringParameters.url) {
    return {
      statusCode: 400,
      body: 'Missing url',
    };
  }

  const url = new URL(req.queryStringParameters.url);
  const notebookId = url.pathname.split('/').at(-1);

  if (!notebookId) {
    return {
      statusCode: 400,
      body: 'Invalid url',
    };
  }

  const data = await tables();
  const noteBook = await data.pads.get({ id: notebookId });
  if (!noteBook) {
    return {
      statusCode: 404,
      body: 'Notebook not found',
    };
  }

  const title = noteBook.name || 'Decipad - Make sense of numbers';

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'link',
      version: '1.0',
      title,
      provider_name: 'Decipad',
      provider_url: 'https://decipad.com',
    }),
  };
});
