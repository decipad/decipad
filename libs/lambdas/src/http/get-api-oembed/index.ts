import { APIGatewayProxyResultV2 as HttpResponse } from 'aws-lambda';
import handle from '../handle';

export const handler = handle(async (req): Promise<HttpResponse> => {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'link',
      version: '1.0',
    }),
  };
});
