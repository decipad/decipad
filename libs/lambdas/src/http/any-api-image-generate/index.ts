import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { ReplicateModels } from '@decipad/shared-config';
import Boom from '@hapi/boom';
import Replicate from 'replicate';
import handle from '../handle';

const { apiKey } = thirdParty().replicate;

const replicate = new Replicate({
  auth: apiKey,
});

type RequestBody = {
  prompt: string;
  fn: string;
};

let model = ReplicateModels[0];

export const handler = handle(async (event) => {
  await expectAuthenticated(event);

  const { body: requestBodyRaw } = event;
  let requestBodyString: string;

  if (event.isBase64Encoded && requestBodyRaw) {
    requestBodyString = Buffer.from(requestBodyRaw, 'base64').toString('utf8');
  } else if (requestBodyRaw) {
    requestBodyString = requestBodyRaw;
  } else {
    throw Boom.notFound(`Missing request body`);
  }

  let requestBody: RequestBody;
  try {
    requestBody = JSON.parse(requestBodyString);
  } catch (e) {
    throw Boom.badData('Request body is not valid JSON');
  }
  if (
    typeof requestBody.prompt !== 'string' ||
    typeof requestBody.fn !== 'string'
  ) {
    throw Boom.badData('Request body has wrong format');
  }

  const { prompt, fn } = requestBody;

  const matchingModel = ReplicateModels.find((m) => m.label === fn);
  if (matchingModel) {
    model = matchingModel;
  }

  const output = await replicate.run(
    model.model as `${string}/${string}` | `${string}/${string}:${string}`,
    {
      input: model.settings(prompt),
    }
  );

  if (!Array.isArray(output) || output.length < 1) {
    throw Boom.internal(`Found no images`);
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      images: output,
    }),
  };
});
