/* eslint-disable no-underscore-dangle */
import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import Boom from '@hapi/boom';
import { encodeStateAsUpdate } from 'yjs';
import { nanoid } from 'nanoid';
import { authenticate } from '@decipad/services/authentication';
import { expectAuthorized } from '@decipad/services/authorization';
import { getSharedDoc } from '@decipad/services/shared-doc';
import { broadcast } from '@decipad/sync-connection-lambdas';
import { decode } from '../../common/resource';
import handle from '../handle';

exports.handler = handle(async (event: APIGatewayProxyEvent) => {
  const secret = event.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  const { user } = await authenticate(event);

  if (!event.pathParameters) {
    throw Boom.notAcceptable('missing parameters');
  }
  const id = decode(event.pathParameters.id!);
  await expectAuthorized({
    resource: id,
    user,
    secret,
    permissionType: 'READ',
  });

  const doc = await getSharedDoc(id, nanoid(), broadcast);
  if (!doc) {
    throw Boom.notFound();
  }
  return Buffer.from(encodeStateAsUpdate(doc)).toString('base64');
});
