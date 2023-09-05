import { Handler } from '@decipad/backendtypes';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { debug } from '../debug';

export default (handler: Handler) => {
  return async (event: APIGatewayProxyEventV2) => {
    debug('event: ', JSON.stringify(event));
    await handler(event);
    return { statusCode: 200 };
  };
};
