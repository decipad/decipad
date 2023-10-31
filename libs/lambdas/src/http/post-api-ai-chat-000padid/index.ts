import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { valuesToMarkdown } from '@decipad/editor-utils';
import { RootDocument } from '@decipad/editor-types';
import { functions } from './functions';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const systemPrompt = `
You are an assistant who helps the user by suggesting changes and helping build models in Decipad documents.
The first message from the user is a markdown document that is the context for all future requests.
You can update document title, add tabs, create tables, summaries, formulas, and more with \`update_document\` function,
only call this function with specific instructions to update specific parts of the document like "Create x in y element" or "Update x to be y".
Don't always call functions, ask follow-up questions to get more information.
Call \`update_document\` function when you need to update document provided initially or when you need to create things which are not specified in available functions.
If you see that you already made a certain function call, don't call it again, call the next one.
Minimize the number of function calls, stop sooner if you can. Refer to message history to see what you already did.
If many (4-5) of the last messages in chat are from assistant, you should stop and ask user to do something.
IMPORTANT: If user asks to do many things which involve more than 10 function_calls, you should ask them a follow-up and try to split task into smaller ones.
`;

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

  // We can be pretty sure this'll be RootDocument as Document is converted to RootDocument when a pad is opened
  const doc = await exportNotebookContent<RootDocument>(padId);

  let stringifiedDoc: string;
  try {
    const [title, ...tabs] = doc.children;

    stringifiedDoc = `{
      title: ${JSON.stringify(title)},
      tabs: [
        ${tabs
          .map((tab): string => {
            return `    {
          name: ${tab.name},
          content: \`${valuesToMarkdown(tab.children)}\`
        }`;
          })
          .join('\n')}
      ]
    }`;

    console.log(stringifiedDoc);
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

  // find last user message
  const lastUserMessage = messages.find((message) => message.role === 'user');

  console.log(lastUserMessage);

  if (!lastUserMessage) {
    throw Boom.internal('No user message found');
  }

  messages.unshift({
    role: 'user',
    content: stringifiedDoc,
  });
  messages.unshift(systemMessageParam);

  const functionsToCall = [];

  const complete = async (ms: ChatCompletionMessageParam[]): any => {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo-0613',
        messages: ms,
        functions,
        temperature: 0.2,
        max_tokens: 2000,
      });

      const { message } = completion.choices[0];
      const { finish_reason } = completion.choices[0];

      console.log(finish_reason);

      if (finish_reason === 'function_call') {
        const newMessages = [...ms];
        newMessages.push(message);
        // console.table(newMessages);
        functionsToCall.push(message.function_call);
        // console.log(message.function_call);
        // console.log(`Run number${functionsToCall.length}`);
        return complete(newMessages);
      }

      console.table(functionsToCall);

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'assistant',
          content: "I'm done!",
          status: 'success',
        }),
      };
    } catch (e) {
      console.log(e);
      throw Boom.internal(e.message);
    }
  };

  return complete(messages);
});
