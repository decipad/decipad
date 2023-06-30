import { Configuration, OpenAIApi } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/config';
import handle from '../handle';

const configuration = new Configuration({
  apiKey: thirdParty().openai.apiKey,
});

const openai = new OpenAIApi(configuration);

const createUserMessageContent = (table: string, columnName: string) => {
  return `\`\`\`
${table}
\`\`\`

Suggest a completion for ${columnName} that is just an array of strings.
`;
};

type RequestBody = {
  table: string;
  columnName: string;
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
  console.log(requestBodyString);

  let requestBody: RequestBody;
  try {
    requestBody = JSON.parse(requestBodyString);
  } catch (e) {
    throw Boom.badData('Request body is not valid JSON');
  }
  if (
    typeof requestBody.table !== 'string' ||
    typeof requestBody.columnName !== 'string'
  ) {
    throw Boom.badData('Request body has wrong format');
  }

  const { table, columnName } = requestBody;

  console.log('message', createUserMessageContent(table, columnName));
  const completion = await openai.createChatCompletion({
    model: 'gpt-3.5-turbo-0613',
    messages: [
      {
        role: 'system',
        content:
          'You use your judgement to create sensible completions for table data, if you think you have a completion then submit it with the `submit_completion` button. The completion must be a simple array of strings',
      },
      {
        role: 'user',
        content: createUserMessageContent(table, columnName),
      },
    ],
    functions: [
      {
        name: 'submit_completion',
        description:
          'Call this function to submit sensible suggestions for column completion',
        parameters: {
          type: 'object',
          properties: {
            [columnName]: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
          required: [columnName],
        },
      },
    ],
    temperature: 0,
    max_tokens: 1000,
    top_p: 1.0,
    frequency_penalty: 0,
    presence_penalty: 0,
  });

  const message = completion.data.choices[0].message;
  if (message && message.function_call) {
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: message.function_call.arguments,
    };
  } else {
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
      },
      body: 'ChatGPT call failed',
    };
  }
});
