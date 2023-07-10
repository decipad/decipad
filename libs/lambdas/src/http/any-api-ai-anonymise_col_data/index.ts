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
  colHeader: string;
  colData: string[];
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
    typeof requestBody.colHeader !== 'string' ||
    !Array.isArray(requestBody.colData) ||
    requestBody.colData.some((d) => typeof d !== 'string')
  ) {
    throw Boom.badData('Request body has wrong format');
  }
  const { colHeader, colData } = requestBody;

  const response = await openai.createChatCompletion({
    model: 'GPT-3.5-turbo-0613',
    messages: [
      {
        role: 'system',
        content:
          'You find creative ways of anonymising column of data while keeping the context. Use the column name as context and make sure you preserve duplication.',
      },
      {
        role: 'user',
        content: `Anonymise this column data:\n\n${colHeader}\n---\n${colData.join(
          '\n'
        )}`,
      },
    ],
    functions: [
      {
        name: 'return_anonymized_col_values',
        description: '',
        parameters: {
          title: 'Anonymized column values',
          description: 'Anonymized column values',
          type: 'array',
          items: {
            type: 'string',
          },
        },
      },
    ],
  });

  const fnCallArgs = response.data.choices[0].message?.function_call?.arguments;

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      anonymised: fnCallArgs,
    }),
  };
});
