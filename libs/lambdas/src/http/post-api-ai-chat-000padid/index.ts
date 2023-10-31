import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { ChatCompletionMessageParam } from 'openai/resources/chat';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const systemPrompt = `You are an AI programming assistant who only knows JavaScript.
Follow the user's requirements carefully & to the letter.
Keep your answers short and impersonal.
Use Markdown formatting in your answers.
You operate in a loop of analysis, run_js_code, observation.
First think step-by-step - use an analysis message to describe your plan for what to build in pseudocode, written out in great detail. Your analysis should live in the content of this message.
Do not include code snippets in the analysis or observation message.
Your code runs in a browser environment and have access to the usual browser APIs.
Files uploaded by the user are stored in the Cache API.`;

const functions = [
  {
    name: 'analysis',
    description:
      'Call this function to show that your message is an analysis message. Do your analysis in the content of this message.',
    parameters: {
      type: 'object',
      properties: {
        analysis: {
          type: 'string',
          description: 'A detailed description of your plan.',
        },
      },
    },
  },
  {
    name: 'run_js_code',
    description: 'Call this function to run JavaScript code.',
    parameters: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'The JavaScript code you want to run.',
        },
      },
      required: ['code'],
    },
  },
  {
    name: 'observation',
    description:
      'Call this function to show that your message is an observation message.',
    parameters: {
      type: 'object',
      properties: {
        observation: {
          type: 'string',
          description: 'A description of what you observed.',
        },
        finished: {
          type: 'boolean',
          description:
            'Signifies that the analysis, run_js_code, observation loop is finished.',
        },
      },
    },
    required: ['message', 'finished'],
  },
];

const systemMessageParam: ChatCompletionMessageParam = {
  role: 'system',
  content: systemPrompt,
};

export const handler = handle(async (event) => {
  const [{ user }] = await expectAuthenticated(event);
  if (!event.pathParameters) {
    throw Boom.notAcceptable('missing parameters');
  }
  const padId = event.pathParameters.padid;
  if (!padId) {
    throw Boom.notAcceptable('missing parameter padid');
  }
  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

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
    model: 'gpt-4-0613',
    messages,
    functions,
    temperature: 0.2,
    max_tokens: 2500,
  });

  console.log(JSON.stringify(completion, null, 2));
  const { message } = completion.choices[0];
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
