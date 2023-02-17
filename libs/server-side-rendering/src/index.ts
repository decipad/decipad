import Boom from '@hapi/boom';
// eslint-disable-next-line import/no-extraneous-dependencies
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';
import { authenticate, AuthResult } from '@decipad/services/authentication';
import { auth } from '@decipad/config';
import { Session } from 'next-auth';
import { renderNotebook } from './renderNotebook';

type Handler = (
  req: APIGatewayProxyEvent
) => Promise<APIGatewayProxyStructuredResultV2 | string | undefined | void>;

function hasUser(authResult: AuthResult): boolean {
  return !!authResult.user;
}

const sessionFromReq = async (req: APIGatewayProxyEvent): Promise<Session> => {
  const authResults = await authenticate(req);
  const userCred = authResults.find(hasUser);
  return {
    expires: new Date(
      Date.now() + auth().userKeyValidationExpirationSeconds
    ).toISOString(),
    user: userCred?.user,
  };
};

export const handler: Handler = async (req) => {
  const notebookId = (req.pathParameters ?? {}).notebookid;
  if (!notebookId) {
    throw Boom.badRequest('no notebook id');
  }

  const body = await renderNotebook({
    notebookId,
    cookies: req.cookies ?? [],
    session: await sessionFromReq(req),
  });
  console.log('RESULT BODY:', body);
  return {
    statusCode: 200,
    body,
    headers: {
      'content-type': 'text/html',
    },
  };
};
