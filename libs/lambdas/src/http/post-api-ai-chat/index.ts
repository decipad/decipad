import { OpenAI } from 'openai';
import { thirdParty } from '@decipad/backend-config';
import handle from '../handle';
import Boom from '@hapi/boom';
import { ChatCompletionMessageParam } from 'openai/resources/chat';

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const systemPrompt = ``;

const systemMessageParam: ChatCompletionMessageParam = {
  role: 'system',
  content: systemPrompt,
};

export const handler = handle(async (event) => {
  const { body: requestBodyRaw } = event;
  let requestBodyString: string;

  if (event.isBase64Encoded && requestBodyRaw) {
    requestBodyString = Buffer.from(requestBodyRaw, 'base64').toString('utf8');
  } else if (requestBodyRaw) {
    requestBodyString = requestBodyRaw;
  } else {
    throw Boom.notFound(`Missing request body`);
  }
  let messages: ChatCompletionMessageParam[];
  try {
    messages = JSON.parse(requestBodyString);
  } catch (e) {
    throw Boom.internal('Request body not valid JSON.');
  }

  messages.unshift(systemMessageParam);

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo-0613',
    messages,
    temperature: 0.3,
    max_tokens: 2500,
  });

  const message = completion.choices[0].message;
  if (!message) {
    throw Boom.internal(`Failed to generate a response`);
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  };
});
