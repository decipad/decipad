import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import Boom from '@hapi/boom';
import { expectAuthenticated } from '@decipad/services/authentication';
import { expectAuthorized } from '@decipad/services/authorization';
import { get } from '@decipad/services/blobs/pads';
import { decode } from '../../common/resource';
import handle from '../handle';

exports.handler = handle(async (event: APIGatewayProxyEvent) => {
  const { user } = await expectAuthenticated(event);

  if (!event.pathParameters) {
    throw Boom.notAcceptable('missing parameters');
  }
  const id = decode(event.pathParameters.id!);
  await expectAuthorized({ resource: id, user, permissionType: 'READ' });

  const doc = await get(id);
  if (!doc) {
    throw Boom.notFound('Not found');
  }
  return doc;
});
