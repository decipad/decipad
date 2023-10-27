import { OpenAI } from 'openai';
import { FromSchema } from 'json-schema-to-ts';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import { parser } from '@lezer/javascript';
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { valuesToMarkdown } from '@decipad/editor-utils';
import handle from '../handle';

export const getEnvVarsFromJs = (js: string) => {
  const ast = parser.parse(js);
  const cursor = ast.cursor();

  const names = new Set<string>();
  do {
    const cursorText = js.substring(cursor.from, cursor.to);
    if (cursor.name !== 'MemberExpression' || cursorText !== 'process.env')
      continue;
    cursor.nextSibling();
    cursor.nextSibling();
    const envVarString = js.substring(cursor.from, cursor.to);

    names.add(envVarString);
  } while (cursor.next());

  return Array.from(names);
};

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const systemPrompt = `You are an assistant who helps the user by making changes to their document.

If you are unclear about the user's instructions you should ask a follow-up question to clarify.

If it sounds like the user is asking for a change to the document, and you understand what they are asking for, then call the \`make_changes\` function.

If the user asks to get data from an external source use the \`fetch_external_data\` without asking follow-up questions.

The first message from the user is a markdown document that is the context for all future requests.`;

const functionBodyDescription = `Code for a the body of an async JavaScript function that uses the fetch API to get data and returns an array of dictionaries.

You don't have access to any dependencies. Do not import any.

Variables like IDs and API keys are provided as environment variables, so you can get them from process.env.

If the user does not provide details about parameters, don't ask them to provide the details. DO NOT use example values like "Item 1", use an environment variable instead.

Use environment variables for _any_ part of a URL path that might change.

Using the Stripe API, here's an example of what NOT to do:

  "const response = await fetch(\`https://api.stripe.com/v1/customers/CUSTOMER_ID\`, {\\n  method: \'GET\',\\n  headers: {\\n    \'Authorization\': \`Bearer STRIPE_API_KEY\`\\n  }\\n});\\n\\nreturn await response.json();"


Instead assume unknown variables are environment variables:

  "const response = await fetch(\`https://api.stripe.com/v1/customers/$\{process.env.customerId}\`, {\\n  method: \'GET\',\\n  headers: {\\n    \'Authorization\': \`Bearer $\{process.env.stripeApiKey}\`\\n  }\\n});\\n\\n\\nreturn response.json();"

You should return either a string, number, boolean, or table-like object. If the data is suitable for tabulation then you should process the data so that it is of the form:

{ 
  key1: [value1a, value1b],
  key2: [value2a, value2b],
}

Rather than

[
  {
    key1: value1a,
    key2: value2a,
  },
  {
    key1: value1b,
    key2: value2b,
  }
]
`;

const makeChangesSchema = {
  name: 'make_changes',
  description:
    "Call this function to proceed with making changes to the user's document.",
  parameters: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
} as const;

type MakeChangesParams = FromSchema<typeof makeChangesSchema['parameters']>;

type MakeChanges = {
  name: typeof makeChangesSchema['name'];
  arguments: MakeChangesParams;
};

const fetchExternalDataSchema = {
  name: 'fetch_external_data',
  description:
    'Call this function when the user needs data from an external API.',
  parameters: {
    type: 'object',
    properties: {
      function_body: {
        type: 'string',
        description: functionBodyDescription,
      },
    },
    required: ['function_body'],
    additionalProperties: false,
  },
} as const;

type FetchExternalDataParams = FromSchema<
  typeof fetchExternalDataSchema['parameters']
>;

type FetchExternalData = {
  name: typeof fetchExternalDataSchema['name'];
  // HACK adding envVars even though we don't expect it back from the API
  arguments: FetchExternalDataParams & { envVars: string[] };
};

export type MessageFunctions = MakeChanges | FetchExternalData;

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

  const doc = await exportNotebookContent(padId);

  let markdown: string;
  try {
    markdown = valuesToMarkdown(doc.children);
  } catch (e) {
    throw Boom.internal('Unable to parse document');
  }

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

  messages.unshift({
    role: 'user',
    content: markdown,
  });
  messages.unshift(systemMessageParam);

  const completion = await openai.chat.completions.create({
    // model: 'gpt-3.5-turbo-0613',
    model: 'gpt-4-0613',
    messages,
    functions: [makeChangesSchema, fetchExternalDataSchema],
    temperature: 0.3,
    max_tokens: 2500,
  });

  let { message } = completion.choices[0];

  if (!message) {
    throw Boom.internal(`Failed to generate a response`);
  }

  let parsedFunctionCall: MessageFunctions;
  if (message.function_call) {
    try {
      parsedFunctionCall = {
        name: message.function_call.name as MessageFunctions['name'],
        arguments: JSON.parse(message.function_call.arguments),
      };

      switch (parsedFunctionCall.name) {
        case 'make_changes': {
          parsedFunctionCall.arguments = {};
          break;
        }

        case 'fetch_external_data': {
          parsedFunctionCall.arguments.envVars = getEnvVarsFromJs(
            parsedFunctionCall.arguments.function_body
          );
          break;
        }
      }

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...message, function_call: parsedFunctionCall }),
      };
    } catch (_) {
      throw Boom.internal('Generated invalid function.');
    }
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  };
});
