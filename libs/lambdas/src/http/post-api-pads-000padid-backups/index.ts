import { getAuthenticatedUser } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import Boom from '@hapi/boom';
import handle from '../handle';
import { getDefined } from '@decipad/utils';

const notebooks = resource('notebook');

export const handler = handle(async (event) => {
  const padId = event.pathParameters?.padid;
  if (!padId) {
    throw Boom.notAcceptable('missing parameters');
  }
  const user = await getAuthenticatedUser(event);
  // Check that the user is authorised to access this pad

  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

  const { body: requestBodyRaw } = event;
  let requestBodyString: string;

  if (event.isBase64Encoded && requestBodyRaw) {
    requestBodyString = Buffer.from(requestBodyRaw, 'base64').toString('utf8');
  } else if (requestBodyRaw) {
    requestBodyString = requestBodyRaw;
  } else {
    throw Boom.notFound(`Missing request body`);
  }
  let document;
  try {
    document = JSON.parse(requestBodyString);
  } catch (e) {
    throw Boom.internal('Request body not valid JSON.');
  }

  return {
    statusCode: 200,
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(document),
  };
});
