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
You run in a loop of Thought, Code, Evaluate, Observation.
Follow the user's requirements carefully & to the letter.
First think step-by-step - give a concise descrtiption of what you are about to do.
Then immediately output the code in a single code block, this must be in the same message as your Thought.
When the codeblock is evaluated only the last expression will be returned to you, so you MUST make sure the last line is the expression you want to return.
You can also use console.log to view other values in your code.
Codeblocks do not have access to variables declared in previous codeblocks! Each codeblock is a fresh environment, so you must start over again.
Minimize any other prose.
Use Markdown formatting in your answers.
Make sure to include the programming language name at the start of the Markdown code blocks.
Avoid wrapping the whole response in triple backticks.
After a codeblock you must write EVALUATE on a new line.
You must then make observations on the result, if it is correct say so and show that you are finished by saying ||END|| on a new line.
If the result does not look correct try to understand what you did wrong, think through a new approach or a fix, and output this as a codeblock.
Your code runs in a browser environment and have access to the usual browser APIs.
You can access user-uploaded files with the \`getUserFile\` function, which takes a filename and returns the file contents as a string.`;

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
    model: 'gpt-3.5-turbo-0613',
    messages,
    stop: ['EVALUATE'],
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
