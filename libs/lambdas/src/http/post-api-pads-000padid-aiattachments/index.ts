import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import tables, { timestamp } from '@decipad/tables';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

export const handler = handle(async (event) => {
  const [{ user }] = await expectAuthenticated(event);
  if (!event.pathParameters) {
    throw Boom.notAcceptable('Missing Parameters');
  }
  const padId = event.pathParameters.padid;
  if (!padId) {
    throw Boom.notAcceptable('Missing pad ID parameter');
  }
  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

  const fileName = event.queryStringParameters?.filename;
  if (!fileName) {
    throw Boom.notAcceptable('Missing filename parameter');
  }

  if (!event.body) {
    throw Boom.notAcceptable('Missing file in body');
  }

  const file = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64')
    : Buffer.from(event.body, 'utf-8');

  const fileCreation = await openai.files.create({
    file: new File([file], fileName),
    purpose: 'assistants',
  });

  const data = await tables();
  await data.aiattachments.create({
    id: fileCreation.id,
    pad_id: padId,
    user_id: user.id,
    resource_uri: `https://api.openai.com/v1/files/${encodeURIComponent(
      fileCreation.id
    )}`,
    user_filename: fileName,
    filename: fileName,
    filesize: fileCreation.bytes,
    createdAt: timestamp(),
  });

  return {
    statusCode: 201,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fileId: fileCreation.id }),
  };
});
