/* eslint-disable no-underscore-dangle */
import { Buffer } from 'buffer';
import Boom from '@hapi/boom';
import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import { nanoid } from 'nanoid';
import { encodeStateAsUpdate } from 'yjs';
import { authenticate } from '@decipad/services/authentication';
import { expectAuthorized } from '@decipad/services/authorization';
import { broadcast } from '@decipad/sync-connection-lambdas';
import { getSharedDoc } from '@decipad/services/shared-doc';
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
  await expectAuthorized({
    resource: id,
    user,
    secret: event.pathParameters.secret,
    permissionType: 'READ',
  });

  const doc = await getSharedDoc(id, nanoid(), broadcast);
  if (!doc) {
    throw Boom.notFound();
  }
  return Buffer.from(encodeStateAsUpdate(doc)).toString('base64');
});
