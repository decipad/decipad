import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { RootDocument } from '@decipad/editor-types';

import { verbalizeDoc } from '@decipad/doc-verbalizer';
import {
  ChatCompletionMessage,
  ChatCompletionMessageParam,
} from 'openai/resources';

import { tables, updateWorkspaceAndUserAiUsage } from '@decipad/tables';
import { track } from '@decipad/backend-analytics';
import { aiusage } from '@decipad/services';
import { OPEN_AI_TOKENS_LIMIT } from '@decipad/backendtypes';
import {
  CONVERSATION_SYSTEM_PROMPT,
  CREATION_SYSTEM_PROMPT,
  MODE_DETECTION_PROMPT,
} from './constants';
import { RequestPayload } from './types';
import { functions } from './functions';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

// eslint-disable-next-line complexity
export const handler = handle(async (event) => {
  const [{ user }] = await expectAuthenticated(event);

  if (!event.pathParameters) {
    throw Boom.notAcceptable('Missing path parameters');
  }
  const padId = event.pathParameters.padid;

  if (!padId) {
    throw Boom.notAcceptable('Missing pad ID parameter');
  }

  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

  const { promptTokensUsed, completionTokensUsed } = await aiusage.sumUsage(
    user.id,
    'users'
  );

  const {
    promptTokensUsed: workspacePrompt,
    completionTokensUsed: workspaceCompletion,
  } = await aiusage.sumUsage(user.id, 'workspaces');

  const totalTokensUsed = promptTokensUsed + completionTokensUsed;
  const workspaceTotalTokensUsed = workspacePrompt + workspaceCompletion;

  let currentReqPrompt = 0;
  let currentReqCompletion = 0;

  if (
    totalTokensUsed > OPEN_AI_TOKENS_LIMIT ||
    workspaceTotalTokensUsed > OPEN_AI_TOKENS_LIMIT
  ) {
    throw Boom.tooManyRequests("You've used too many tokens");
  }

  // We can be pretty sure this'll be RootDocument as Document is converted to RootDocument when a pad is opened
  const doc = await exportNotebookContent<RootDocument>(padId);

  const { pads } = await tables();

  const workspaceId = (await pads.get({ id: padId }))?.workspace_id;

  let verbalizedDoc: string;

  try {
    const { verbalized } = verbalizeDoc(doc);
    verbalizedDoc = verbalized.map((v) => v.verbalized).join('\n');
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

  const payload: RequestPayload = JSON.parse(requestBodyString);

  const { messages } = payload;

  const userMessage = messages.at(-1);

  if (!userMessage) {
    throw Boom.notFound('Missing user message');
  }

  const modeCompletion = await openai.chat.completions.create({
    model: 'gpt-4-1106-preview',
    messages: [
      {
        role: 'system',
        content: MODE_DETECTION_PROMPT,
      },
      userMessage,
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
    max_tokens: 100,
  });

  currentReqPrompt += modeCompletion.usage?.prompt_tokens ?? 0;
  currentReqCompletion += modeCompletion.usage?.completion_tokens ?? 0;

  updateWorkspaceAndUserAiUsage({
    userId: user.id,
    workspaceId,
    aiModel: 'gpt-4-1106-preview',
    tokensUsed: {
      promptTokensUsed: modeCompletion.usage?.prompt_tokens ?? 0,
      completionTokensUsed: modeCompletion.usage?.completion_tokens ?? 0,
    },
  });

  track({
    event: `ApiChatLambda-mode:mode-choice`,
    userId: user.id,
    properties: {
      padId,
      promptTokensUsed: modeCompletion.usage?.prompt_tokens ?? 0,
      completionTokensUsed: modeCompletion.usage?.completion_tokens ?? 0,
    },
  });

  const modeObjectString = modeCompletion.choices[0].message.content;

  if (!modeObjectString) {
    throw Boom.internal('Unable to parse mode');
  }

  const parsedContent = JSON.parse(modeObjectString);

  // Helper to get key of max value in object
  const getKeyOfMaxValue = (obj: { [key: string]: number }) =>
    Object.entries(obj).reduce((maxEntry, currentEntry) =>
      currentEntry[1] > maxEntry[1] ? currentEntry : maxEntry
    )[0];

  const mode = getKeyOfMaxValue(parsedContent);

  let message: ChatCompletionMessage;

  const docMessage: ChatCompletionMessageParam = {
    role: 'user',
    content: `This is my current document: \n ${verbalizedDoc}`,
  };

  if (mode === 'creation') {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-1106-preview',
      messages: [
        {
          role: 'system',
          content: CREATION_SYSTEM_PROMPT,
        },
        docMessage,
        ...messages,
      ],
      functions,
      temperature: 0.1,
      max_tokens: 1200,
    });

    currentReqPrompt += completion.usage?.prompt_tokens ?? 0;
    currentReqCompletion += completion.usage?.completion_tokens ?? 0;

    updateWorkspaceAndUserAiUsage({
      userId: user.id,
      workspaceId,
      aiModel: 'gpt-4-1106-preview',
      tokensUsed: {
        promptTokensUsed: completion.usage?.prompt_tokens ?? 0,
        completionTokensUsed: completion.usage?.completion_tokens ?? 0,
      },
    });

    track({
      event: `ApiChatLambda-mode:model`,
      userId: user.id,
      properties: {
        padId,
        promptTokensUsed: modeCompletion.usage?.prompt_tokens ?? 0,
        completionTokensUsed: modeCompletion.usage?.completion_tokens ?? 0,
      },
    });
    message = completion.choices[0].message;
  } else {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-1106-preview',
      messages: [
        {
          role: 'system',
          content: CONVERSATION_SYSTEM_PROMPT,
        },
        docMessage,
        ...messages,
      ],
      temperature: 0.6,
      max_tokens: 800,
    });

    currentReqPrompt += completion.usage?.prompt_tokens ?? 0;
    currentReqCompletion += completion.usage?.completion_tokens ?? 0;

    updateWorkspaceAndUserAiUsage({
      userId: user.id,
      workspaceId,
      aiModel: 'gpt-4-1106-preview',
      tokensUsed: {
        promptTokensUsed: completion.usage?.prompt_tokens ?? 0,
        completionTokensUsed: completion.usage?.completion_tokens ?? 0,
      },
    });

    track({
      event: `ApiChatLambda-mode:ask`,
      userId: user.id,
      properties: {
        padId,
        promptTokensUsed: modeCompletion.usage?.prompt_tokens ?? 0,
        completionTokensUsed: modeCompletion.usage?.completion_tokens ?? 0,
      },
    });
    message = completion.choices[0].message;
  }
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      mode,
      message,
      usage: {
        promptTokensUsed: currentReqPrompt,
        completionTokensUsed: currentReqCompletion,
      },
    }),
  };
});
