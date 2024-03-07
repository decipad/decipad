/* eslint-disable camelcase */
import { getDefined } from '@decipad/utils';
import handle from '../handle';
import Boom from '@hapi/boom';
import { oauth } from '@decipad/services';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';

export const handler = handle(async (event) => {
  if (
    event.queryStringParameters == null ||
    event.queryStringParameters.code == null ||
    event.queryStringParameters.state == null
  ) {
    throw Boom.badRequest('Must contain query strings with `code`');
  }

  const code = getDefined(getDefined(event.queryStringParameters).code);
  const state = getDefined(getDefined(event.queryStringParameters).state);

  const data = await tables();

  const ws = await data.workspaces.get({ id: state });
  if (ws == null) {
    throw Boom.badRequest('State parameter doesnt match state');
  }

  //
  // Directly after getting the code from the user's redirection.
  // We will ask the OAuth provider to give us the users access token.
  //
  // Currently we only OAuth agains't notion
  //

  const { access_token } = await oauth.getAccessToken('notion', { code });

  await oauth.insertAccessToken({
    provider: 'notion',
    workspace_id: ws.id,
    id: nanoid(),
    access_token,
  });

  return {
    statusCode: 200,
  };
});
