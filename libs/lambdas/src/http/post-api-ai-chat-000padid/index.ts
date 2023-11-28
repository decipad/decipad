import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { RootDocument } from '@decipad/editor-types';

import { verbalizeDoc } from '@decipad/doc-verbalizer';

import { generateOpenAIFunctions } from './helpers';
import { Assistant } from 'openai/resources/beta/assistants/assistants';
import {
  RequiredActionFunctionToolCall,
  Run,
} from 'openai/resources/beta/threads/runs/runs';
import { RequestPayload } from './types';
import { ASSISTANT_SYSTEM_PROMPT, COMPLETED_STATUSES } from './constants';
import { ThreadMessage } from 'openai/resources/beta/threads/messages/messages';

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

const retrieveRunUntilCompleted = async (
  threadId: string,
  runId: string
): Promise<Run> => {
  const run = await openai.beta.threads.runs.retrieve(threadId, runId);
  console.log(run);

  if (COMPLETED_STATUSES.includes(run.status)) {
    return run;
  }
  await new Promise((resolve) => {
    setTimeout(resolve, 2000);
  });
  return retrieveRunUntilCompleted(threadId, runId);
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

  let verbalizedDoc: string;

  try {
    const { verbalized } = verbalizeDoc(doc);

    verbalizedDoc = verbalized.map((v) => v.verbalized).join('\n');
    console.log('This is the verbalized doc:');
    console.log(verbalizedDoc);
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

  let assistant: Assistant;

  const { message, outputs } = payload;
  let { threadId, runId } = payload;

  // get the agent mode from messages
  try {
    try {
      const newFunctions = generateOpenAIFunctions();
      assistant = await openai.beta.assistants.update(
        'asst_sxZeyVokLqw9FpLoZcOz7SYL',
        {
          instructions: ASSISTANT_SYSTEM_PROMPT,
          tools: [...newFunctions, { type: 'retrieval' }],
        }
      );
    } catch (e) {
      throw Boom.internal('Unable to get assistant');
    }

    // This is declaration for run variable, we need to declare it here so we can use it in the if statement
    let run: Run;

    // We check if payload contains message, meaning we need to add new message to the thread
    if (message) {
      const modifiedUserMessage = {
        ...message,
        content: `${message.content}\n This is my current document:\n ${verbalizedDoc}`,
      };

      // If we have a threadId, we add the message to the thread
      if (threadId) {
        try {
          console.log(threadId);
          const thread = await openai.beta.threads.messages.create(
            threadId,
            modifiedUserMessage
          );
          console.log(thread);
        } catch (e) {
          throw Boom.internal('Unable to add message to thread');
        }
      } else {
        try {
          // If we don't have a threadId, we create a new thread
          const thread = await openai.beta.threads.create({
            messages: [modifiedUserMessage],
          });
          console.log(thread);

          // We set the threadId to the newly created thread
          threadId = thread.id;
        } catch (e) {
          throw Boom.internal('Unable to create thread');
        }
      }

      const lastUserMessage = (
        await openai.beta.threads.messages.list(threadId, { order: 'asc' })
      ).data.at(-1);

      console.log('This is the last user message:');
      console.log(lastUserMessage);

      // We create a new run after we add the message to the thread
      run = await openai.beta.threads.runs.create(threadId, {
        assistant_id: assistant.id,
      });

      console.log(run);

      // We set the runId to the newly created run
      runId = run.id;
    }

    let response: ThreadMessage | null | undefined = null;
    let toolCalls: RequiredActionFunctionToolCall[] | null = null;

    if (runId && threadId) {
      if (outputs) {
        // We submit the outputs to the run
        const submittedOutputs =
          await openai.beta.threads.runs.submitToolOutputs(
            threadId,
            runId,
            outputs
          );

        console.log('This is the submitted outputs:');
        console.log(submittedOutputs);
      }

      run = await retrieveRunUntilCompleted(threadId, runId);

      if (
        run.status === 'requires_action' &&
        run.required_action?.submit_tool_outputs.tool_calls
      ) {
        toolCalls = run.required_action?.submit_tool_outputs.tool_calls;
      } else {
        const ress = (await openai.beta.threads.messages.list(threadId)).data;
        console.log('This is the response:');
        console.log(JSON.stringify(ress, null, 2));
        response = ress.at(0);
      }
    } else {
      throw Boom.internal('Unable to get runId or threadId');
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ threadId, runId, response, toolCalls }),
    };
  } catch (e: any) {
    console.log(e);
    throw Boom.internal(e.message);
  }
});
