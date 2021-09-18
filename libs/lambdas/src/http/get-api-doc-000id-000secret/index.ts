import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import Automerge from 'automerge';
import { authenticate } from '@decipad/services/authentication';
import { isAuthorized } from '@decipad/services/authorization';
import { get } from '@decipad/services/blobs/pads';
import { decode } from '../../common/resource';
import handle from '../handle';

exports.handler = handle(async (event: APIGatewayProxyEvent) => {
  const { user } = await authenticate(event);

  if (
    !event.pathParameters ||
    !event.pathParameters.id ||
    !event.pathParameters.secret
  ) {
    return {
      statusCode: 401,
      body: 'missing parameters',
    };
  }
  const id = decode(event.pathParameters.id!);
  if (!(await isAuthorized(id, user, event.pathParameters.secret, 'READ'))) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  const doc = await get(id);
  if (!doc) {
    return {
      statusCode: 403,
      body: 'Not found',
    };
  }
  return Automerge.load(doc);
});
