import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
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

  let version;

  switch (fn) {
    default:
      version =
        'stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b' as const;
  }

  const output = await replicate.run(version, {
    input: {
      width: 768,
      height: 768,
      prompt,
      refine: 'expert_ensemble_refiner',
      scheduler: 'K_EULER',
      lora_scale: 0.6,
      num_outputs: 4,
      guidance_scale: 7.5,
      apply_watermark: false,
      high_noise_frac: 0.8,
      negative_prompt: '',
      prompt_strength: 0.8,
      num_inference_steps: 25,
    },
  });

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
