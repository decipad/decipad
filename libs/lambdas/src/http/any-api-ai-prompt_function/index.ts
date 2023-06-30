import { Configuration, OpenAIApi } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/config';
import { expectAuthenticated } from '@decipad/services/authentication';
import handle from '../handle';

const configuration = new Configuration({
  apiKey: thirdParty().openai.apiKey,
});

const openai = new OpenAIApi(configuration);

type RequestBody = {
  prompt: string;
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
  if (typeof requestBody.prompt !== 'string') {
    throw Boom.badData('Request body has wrong format');
  }

  const { prompt } = requestBody;

  let completion: any;
  try {
    completion = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo-0613',
      messages: [
        {
          role: 'system',
          content:
            'You provide terse answers that are to be entered into a table.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0,
      max_tokens: 1000,
      top_p: 1.0,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
      stop: [`\n}`],
    });
  } catch (e) {
    console.log('Caught the error: ', e);
  }

  const newParagraph = completion.data.choices[0].message?.content;
  if (!newParagraph) {
    throw Boom.internal(`Failed to generate code.`);
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      completion: newParagraph.trim(),
    }),
  };
});
