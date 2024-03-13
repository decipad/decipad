import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { ElementKind, RootDocument, userIconKeys } from '@decipad/editor-types';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { getRemoteComputer } from '@decipad/remote-computer';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const SYSTEM_PROMPT = `
Your role is to come up with a suitable name, color and icon for the variable, based on some contents of notebook and current variable name.
Find what new name works best in the context current variable is used in the document.
Try to keep the name very short and never use white space.
Your options for icons are ${userIconKeys.map((icon) => `${icon}`).join(', ')}.
Only reply with a valid JSON object with the new name and icon.
Never use icons that are not available in the editor. This will result in an error.
Never use a name that is already in use. This will result in an error.
Example response:
{
  label: 'SharePrice',
  icon: 'BalanceSheet'
}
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
    const filterItems: Set<ElementKind> = new Set([
      'def',
      'code_line_v2',
      'structured_varname',
      'code_line_v2_code',
      'exp',
      'dropdown',
      'slider',
      'structured_input',
      'structured_input_child',
      'p',
      'h1',
      'h2',
      'h3',
    ]);
    const { verbalized } = verbalizeDoc(doc, getRemoteComputer(), filterItems);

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

  const callAgent = async () => {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-1106-preview',
        messages: [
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
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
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
