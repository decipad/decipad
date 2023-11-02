import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { RootDocument } from '@decipad/editor-types';
import { functions } from './functions';

import { valuesToMarkdown } from '@decipad/editor-utils';
import { CONVERSATION_PREPROMPT, FUNCTION_PREPROMPT } from './preprompt';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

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

    stringifiedDoc = `Notebook Title: ${JSON.stringify(title.children[0].text)},
      ${tabs
        .map(
          (tab) =>
            `Tab: ${JSON.stringify(tab.name)}
${valuesToMarkdown(tab.children)}
`
        )
        .join('\n')}
    `;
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

  const { messages, agent, aiConfig } = JSON.parse(requestBodyString);

  const conversationAgent = async (ms: ChatCompletionMessageParam[]): any => {
    console.log('ask agent called');
    console.log(aiConfig);

    if (aiConfig.useAskModePreprompt) {
      CONVERSATION_PREPROMPT.reverse().forEach((message) => {
        messages.unshift(message);
      });
    }
    messages.unshift({
      role: 'user',
      content: `Here is the notebook we'll be referring to: ${stringifiedDoc}`,
    });
    messages.unshift({
      role: 'system',
      content: aiConfig.askModePrompt,
    });

    console.log(messages);

    try {
      const completion = await openai.chat.completions.create({
        model: aiConfig.useAskModePretrainedModel
          ? 'ft:gpt-3.5-turbo-0613:team-n1n-co::86fVKLap'
          : 'gpt-3.5-turbo-0613',
        messages: ms,
        temperature: aiConfig.askModeTemperature,
        functions: [
          {
            name: 'make_changes',
            description: 'Call this function to make changes to the document',
            parameters: {
              type: 'object',
              properties: {
                prompt: {
                  type: 'string',
                  description:
                    'Detailed prompt describing what changes need to be made',
                },
              },
              required: ['prompt'],
            },
          },
        ],
        max_tokens: 500,
      });

      const { message } = completion.choices[0];

      console.log("conversation agent's response");
      console.log(message);

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      };
    } catch (e) {
      console.log(e);
      throw Boom.internal(e.message);
    }
  };

  const functionAgent = async (ms: ChatCompletionMessageParam[]): any => {
    console.log('create agent called');
    console.log(aiConfig);

    if (aiConfig.useCreateModePreprompt) {
      FUNCTION_PREPROMPT.reverse().forEach((message) => {
        messages.unshift(message);
      });
    }
    messages.unshift({
      role: 'user',
      content: `This is the existing document: ${stringifiedDoc}`,
    });
    messages.unshift({
      role: 'system',
      content: aiConfig.createModePrompt,
    });

    console.log(messages);

    try {
      const completion = await openai.chat.completions.create({
        model: aiConfig.useCreateModePretrainedModel
          ? 'ft:gpt-3.5-turbo-0613:team-n1n-co::86fVKLap'
          : 'gpt-3.5-turbo-0613',
        messages: ms,
        functions,
        temperature: aiConfig.createModeTemperature,
        max_tokens: 200,
      });

      const { message } = completion.choices[0];

      console.log(message);

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      };
    } catch (e) {
      console.log(e);
      throw Boom.internal(e.message);
    }
  };

  switch (agent) {
    case 'ask':
      return conversationAgent(messages);
    case 'create':
      return functionAgent(messages);
    default:
      throw Boom.notFound(`Unknown agent ${agent}`);
  }
});
