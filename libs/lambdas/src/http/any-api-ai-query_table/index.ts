import { Configuration, OpenAIApi, ChatCompletionFunctions } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import handle from '../handle';
import { createMessages } from './createMessages';

const configuration = new Configuration({
  apiKey: thirdParty().openai.apiKey,
});

const openai = new OpenAIApi(configuration);

const functions: Array<ChatCompletionFunctions> = [
  {
    name: 'insert_content',
    description:
      "Insert text into the user's document. Takes a text string and a line number and inserts the text below the line number. It is best to use this to make small insertions to update the document.",
    parameters: {
      type: 'object',
      properties: {
        line: {
          type: 'number',
          description: 'Text is inserted after this line number.',
        },
        text: {
          type: 'string',
          description: 'Text to be inserted into user document.',
        },
      },
      required: ['line', 'text'],
    },
  },
  {
    name: 'replace_lines',
    description:
      'Replace the lines in the inclusive range of `from` to `optional_to` with the text provided in the `text` argument. If no  value is specified for `optional_to` then only the line at `from` is replaced.',
    parameters: {
      type: 'object',
      properties: {
        from: {
          type: 'number',
          description: 'Line number at start of range to be replaced.',
        },
        optional_to: {
          type: 'number',
          description: 'Line number at end of range to be replaced (optional).',
        },
        text: {
          type: 'string',
          description: 'Text used to replace range.',
        },
      },
      required: ['from', 'text'],
    },
  },
  {
    name: 'delete_lines',
    description:
      'Delete the lines in the inclusive range of `from` to `optional_to`. If no  value is specified for `optional_to` then only the line at `from` is deleted.',
    parameters: {
      type: 'object',
      properties: {
        from: {
          type: 'number',
          description: 'Line number at start of range to be deleted.',
        },
        optional_to: {
          type: 'number',
          description: 'Line number at end of range to be deleted (optional).',
        },
      },
      required: ['from'],
    },
  },
];

type RequestBody = {
  document: string;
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
  if (
    typeof requestBody.document !== 'string' ||
    typeof requestBody.prompt !== 'string'
  ) {
    throw Boom.badData('Request body has wrong format');
  }
  const completion = await openai.createChatCompletion({
    model: 'gpt-3.5-turbo',
    messages: createMessages(requestBody.document, requestBody.prompt),
    functions,
    temperature: 0.1,
  });

  const completionData = completion.data;

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(completionData),
  };
});
