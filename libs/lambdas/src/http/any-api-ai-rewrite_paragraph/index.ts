import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import handle from '../handle';
import type { Completion } from 'openai/resources';
import { resourceusage } from '@decipad/services';

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

type RequestBody = {
  paragraph: string;
  prompt: string;
  workspaceId?: string;
};

const createPrompt = ({ paragraph, prompt }: RequestBody) => {
  return `Original paragraph:

${paragraph}

Paragraph rewritten ${prompt}:`;
};

export const handler = handle(async (event) => {
  const [{ user }] = await expectAuthenticated(event);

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
    typeof requestBody.paragraph !== 'string' ||
    typeof requestBody.prompt !== 'string'
  ) {
    throw Boom.badData('Request body has wrong format');
  }

  const hasReachedLimit = await resourceusage.ai.hasReachedLimit(
    requestBody.workspaceId ?? ''
  );

  if (hasReachedLimit) {
    throw Boom.paymentRequired('You are out of AI credits');
  }

  const prompt = createPrompt(requestBody);

  let completion: Completion;

  try {
    completion = await openai.completions.create({
      model: 'gpt-3.5-turbo-instruct',
      prompt,
      temperature: 0.75,
      max_tokens: 300,
      top_p: 1.0,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
    });
  } catch (e) {
    throw Boom.internal('OpenAI request failed', e);
  }
  const newParagraph = completion.choices[0].text;
  if (!newParagraph) {
    throw Boom.internal(`Could not rewrite paragraph`);
  }

  await resourceusage.ai.updateWorkspaceAndUser({
    userId: user.id,
    workspaceId: requestBody.workspaceId,
    usage: completion.usage,
    model: 'gpt-3.5-turbo-instruct',
  });

  const [newPrompt, newCompletion] = await resourceusage.getAiTokens(
    'workspaces',
    requestBody.workspaceId ?? ''
  );

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      completion: newParagraph.trim(),
      usage: {
        promptTokensUsed: newPrompt,
        completionTokensUsed: newCompletion,
      },
    }),
  };
});
