import { expectAuthenticated } from '@decipad/services/authentication';
import { getDefined } from '@decipad/utils';
import { User } from '@decipad/backendtypes';
import { APIGatewayProxyResultV2 as HttpResponse } from 'aws-lambda';
import Boom from '@hapi/boom';
import { app } from '@decipad/config';
import { expectAuthorized } from '@decipad/services/authorization';
import handle from '../handle';

async function checkAccess(
  user: User | undefined,
  padId: string
): Promise<void> {
  if (!user) {
    throw Boom.forbidden('Needs authentication');
  }

  const resource = `/pads/${padId}`;
  await expectAuthorized({ resource, user, permissionType: 'WRITE' });
}

export const handler = handle(async (event): Promise<HttpResponse> => {
  const padId = getDefined(
    getDefined(event.pathParameters).padid,
    'need a padid argument'
  );
  const url = getDefined(
    getDefined(event.pathParameters).url,
    'need a url parameter'
  );
  const [{ user }] = await expectAuthenticated(event);
  await checkAccess(user, padId);

  return {
    statusCode: 200,
    body: `${app().urlBase}/n/${encodeURIComponent(
      padId
    )}?import=${encodeURIComponent(url)}`,
  };
});
