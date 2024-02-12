import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { RootDocument } from '@decipad/editor-types';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { getRemoteComputer } from '@decipad/remote-computer';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const SYSTEM_PROMPT = `
Your role is to come up with a suitable name for the variable, based on content of notebook and current variable name.
Find in the document where current variable name is used, and what instead would fit.
Try to keep the name very short and never use white space.
Only reply with plain string (no quotes) containing only new variable name.
`;

export const handler = handle(async (event) => {
  const [{ user }] = await expectAuthenticated(event);
  if (!event.pathParameters) {
    throw Boom.notAcceptable('missing parameters');
  }
  const padId = event.pathParameters.padid;
  if (!padId) {
    throw Boom.notAcceptable('missing parsameter padid');
  }
  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

  // We can be pretty sure this'll be RootDocument as Document is converted to RootDocument when a pad is opened
  const doc = await exportNotebookContent<RootDocument>(padId);

  let verbalizedDoc: string;

  try {
    const { verbalized } = verbalizeDoc(doc, getRemoteComputer());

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

  const payload = JSON.parse(requestBodyString);

  const { currentName } = payload;

  const messages = [
    {
      role: 'system',
      content: SYSTEM_PROMPT,
    },
    {
      role: 'user',
      content: `
        This is the existing Decipad notebook:
        ${verbalizedDoc}
      `,
    },
    {
      role: 'user',
      content: `
        This is the current name of the variable:
        ${currentName}
      `,
    },
  ];

  console.log(messages);

  const callAgent = async () => {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-1106-preview',
        messages: [
          {
            role: 'system',
            content:
              'Your role is to come up with a suitable name for the variable, based on content of notebook and current variable name. Find in the document where current variable name is used, and what instead would fit. Try to keep the name very short and never use white space. Only reply with plain string (no quotes) containing only new variable name.',
          },
          {
            role: 'user',
            content: `
              This is the existing Decipad notebook:
              ${verbalizedDoc}
            `,
          },
          {
            role: 'user',
            content: `
              This is the current name of the variable:
              ${currentName}
            `,
          },
        ],
        temperature: 0.2,
        max_tokens: 150,
      });

      const { message } = completion.choices[0];

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      };
    } catch (e: any) {
      console.log(e);
      throw Boom.internal(e.message);
    }
  };

  return callAgent();
});
