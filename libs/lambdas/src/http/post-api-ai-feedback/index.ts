import Boom from '@hapi/boom';

import { expectAuthenticated } from '@decipad/services/authentication';

import handle from '../handle';

export const handler = handle(async (event) => {
  await expectAuthenticated(event);

  let { body } = event;
  if (!body) {
    throw Boom.notAcceptable('missing body');
  }
  if (event.isBase64Encoded) {
    body = Buffer.from(body, 'base64').toString('utf-8');
  }

  console.log('body', body);

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify('success'),
  };
});
