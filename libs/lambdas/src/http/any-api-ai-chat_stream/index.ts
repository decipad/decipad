/* eslint-disable camelcase */
import { JSONValue, Message, ToolInvocationUIPart } from '@ai-sdk/ui-utils';
import { ResponseStream, streamifyResponse } from 'lambda-stream';
import {
  generateObject,
  generateText,
  NoSuchToolError,
  pipeDataStreamToResponse,
  streamText,
  ToolResult,
} from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createDeepInfra } from '@ai-sdk/deepinfra';
import { createVertex } from '@ai-sdk/google-vertex';
import { createGroq } from '@ai-sdk/groq';
import { getDefined } from '@decipad/utils';
import { badRequest, boomify, notFound } from '@hapi/boom';
import { HttpResponseStream } from './HttpResponseStream';
import { expectAuthenticated } from '@decipad/services/authentication';
import {
  dataAnalystAgentPrompt,
  dataAnalystAgentTools,
} from 'libs/ai-shared/src/agents/data-analyst';

import {
  getWorkspace,
  getWorkspaceQuery,
} from 'libs/backend-data-lake/src/utils/workspace';
import { User } from '@decipad/backendtypes';
import { processToolCalls } from 'libs/ai-shared/src/utils';
import {
  toolsRequiringConfirmation,
  systemPrompt,
  tools,
} from 'libs/ai-shared/src/tools';
import { enhanceResponseStream } from './enhanceResponseStream';
import { queryWorkspaceTables } from 'libs/backend-data-lake/src/services/queryWorkspace';

const providers = {
  openai: () =>
    createOpenAI({
      apiKey: getDefined(
        process.env.OPENAI_API_KEY,
        'OPENAI_API_KEY is not defined'
      ),
    }),
  deepinfra: () =>
    createDeepInfra({
      apiKey: getDefined(
        process.env.DEEPINFRA_API_KEY,
        'DEEPINFRA_API_KEY is not defined'
      ),
    }),
  groq: () =>
    createGroq({
      apiKey: getDefined(
        process.env.GROQ_API_KEY,
        'GROQ_API_KEY is not defined'
      ),
    }),
  googleVertex: () => {
    const base64Key = getDefined(
      process.env.GOOGLE_VERTEX_API_KEY,
      'GOOGLE_VERTEX_API_KEY is not defined'
    );

    const jsonString = Buffer.from(base64Key, 'base64').toString('utf-8');

    return createVertex({
      location: getDefined(
        process.env.GOOGLE_VERTEX_LOCATION,
        'GOOGLE_VERTEX_LOCATION is not defined'
      ),
      project: getDefined(
        process.env.GOOGLE_VERTEX_PROJECT,
        'GOOGLE_VERTEX_PROJECT is not defined'
      ),
      googleAuthOptions: {
        credentials: JSON.parse(jsonString),
      },
    });
  },
};

type RequestBody = {
  messages: Array<Message>;
  notebookId: string;
  data?: {
    context?: string;
    mode?: 'notebook' | 'data-mode';
  };
};

const replyWithError = (responseStream: ResponseStream, _error: Error) => {
  const err = boomify(_error);
  const httpResponseMetadata = err.output.payload;
  responseStream = HttpResponseStream.from(
    responseStream,
    httpResponseMetadata
  );
  responseStream.write(`3:${JSON.stringify(err.output.payload.message)}\n`);
  responseStream.end();
};

// Declare awslambda as a global object
declare global {
  const awslambda: {
    HttpResponseStream: {
      from(stream: any, metadata: any): any;
    };
  };
}

export const handler = streamifyResponse(async (event, responseStream) => {
  const httpResponseMetadata = {
    statusCode: 200,
    statusMessage: 'OK',
    headers: {},
  };

  responseStream = HttpResponseStream.from(
    responseStream,
    httpResponseMetadata
  );

  if (event.requestContext.http.method === 'OPTIONS') {
    responseStream.write('OK');
    responseStream.end();

    return;
  }

  try {
    // get provider
    const providerName = event.queryStringParameters?.provider;
    const providerConstructor =
      providers[providerName as keyof typeof providers];

    if (!providerConstructor) {
      throw notFound(`Provider ${providerName} not found`);
    }

    // get model
    const model = event.queryStringParameters?.model;
    if (!model) {
      throw badRequest('Invalid request: model parameter is required');
    }

    // get messages
    let messages: Array<Message> = [];

    let body: RequestBody = {
      messages: [],
      notebookId: '',
      data: {
        context: '',
        mode: 'notebook',
      },
    };

    if (event.body) {
      body = JSON.parse(
        event.isBase64Encoded
          ? Buffer.from(event.body, 'base64').toString()
          : event.body
      );

      if (body.messages) {
        messages = body.messages;
      }
    }

    if (body.data?.context?.length) {
      const messagesWithContext: Array<Message> = [
        ...messages.slice(0, -1),
        {
          role: 'user',
          content: body.data.context,
          id: 'context-system-message',
        },
        {
          role: 'user',
          content: `User selections: ${JSON.stringify(
            body.data.userSelections
          )}`,
          id: 'user-selection-system-message',
        },
        ...messages.slice(-1),
      ];

      messages = messagesWithContext;
    }

    const provider = providerConstructor();

    // Define data-related tools
    const dataRelatedTools = {
      getData: tools.getData,
      saveData: tools.saveData,
      getTableSchema: tools.getTableSchema,
      think: tools.think,
      planNotebookSteps: tools.planNotebookSteps,
      replyMessage: tools.replyMessage,
    };

    // Select tools based on mode
    const selectedTools =
      body.data?.mode === 'data-mode'
        ? { ...dataRelatedTools, ...toolsRequiringConfirmation }
        : { ...tools, ...toolsRequiringConfirmation };

    const [authUser] = await expectAuthenticated(event);
    const rawWorkspaceId = await getWorkspace(
      body.notebookId,
      authUser.user
    ).then((id) => id.replaceAll('-', '_'));
    const workspaceId = `workspaces_${(
      await getWorkspace(body.notebookId, authUser.user)
    ).replaceAll('-', '_')}`;

    pipeDataStreamToResponse(
      enhanceResponseStream(responseStream, httpResponseMetadata),
      {
        status: 200,
        statusText: 'OK',
        headers: {},
        execute: async (dataStream) => {
          const [processedMessages, processedTools] = await processToolCalls(
            {
              messages,
              dataStream,
              tools: selectedTools,
            },
            {
              // Tools that require confirmation
              confirmSaveData: async ({ varName }) =>
                `You may now safely call saveData with varName=${varName}`,
            },
            {
              // Tools that are automatically executed in the backend
              // @ts-expect-error TODO: fix this type
              think: async () => 'done',
              planNotebookSteps: async () => 'done',
              getTables: async () => {
                try {
                  return await queryWorkspaceTables(rawWorkspaceId);
                } catch (error) {
                  console.error('Error in getTables:', error);

                  return `Error. Fix the query and call the tool again. \n\n${error}\n\n---\n\n`;
                }
              },
              // @ts-expect-error TODO: fix this type
              getTableSchema: async ({ tableNames }) => {
                try {
                  console.log('🚀 ~ execute: ~ getTableSchema:', tableNames);

                  const data = await getTableSchema(
                    tableNames,
                    body.notebookId,
                    workspaceId,
                    authUser.user
                  );
                  return data;
                } catch (error) {
                  console.error('Error in getTableSchema:', error);
                  return `Error in getTableSchema: ${error}`;
                }
              },
              // @ts-expect-error TODO: fix this type
              handoverAnalysis: async (args, { toolCallId }) => {
                try {
                  const [processedAnalystMessages, processedAnalystTools] =
                    await processToolCalls(
                      {
                        messages,
                        dataStream,
                        tools: dataAnalystAgentTools,
                      },
                      {
                        // Tools that require confirmation
                        // @ts-expect-error TODO: fix this type
                        confirmSaveData: async ({ varName }) =>
                          `You may now safely call saveData with varName=${varName}`,
                      },
                      {
                        fetchDataQuery: async ({ query }) => {
                          try {
                            const data = await getWorkspaceQuery(
                              body.notebookId,
                              { query, time: +new Date() },
                              authUser.user
                            );
                            return data;
                          } catch (error) {
                            console.error('Error in fetchDataQuery:', error);
                            let suggestion = '';

                            if (query.includes('WITH')) {
                              suggestion = `Suggestion: Replace the first "WITH" clause with ","`;
                            }

                            return `Error. Fix the query and call the tool again. \n\n${error}\n\n---\n\n${suggestion}`;
                          }
                        },
                        getTableSchema: async ({ tableNames }) => {
                          try {
                            const data = await getTableSchema(
                              tableNames,
                              body.notebookId,
                              workspaceId,
                              authUser.user
                            );
                            return data;
                          } catch (error) {
                            console.error('Error in getTableSchema:', error);
                            return `Error in getTableSchema: ${error}`;
                          }
                        },
                        thinkAnalytically: async ({ nextStep }) =>
                          `Do this: ${nextStep}`,
                        reportInsights: async () => 'done',
                      }
                    );

                  const { steps } = await generateText({
                    system: dataAnalystAgentPrompt(new Date()),
                    model: provider(model),
                    tools: processedAnalystTools,
                    maxSteps: 25,
                    toolChoice: 'required',
                    temperature: 1, // mandatory for o4-mini
                    messages: [
                      ...(processedAnalystMessages as any),
                      { content: args.request, role: 'user' },
                    ],
                    onStepFinish: (step) => {
                      if (!step.toolResults) return;

                      step.toolResults.forEach(
                        (toolResult: ToolResult<string, any, any>) => {
                          const toolStep: ToolInvocationUIPart & {
                            originalToolCallId: string;
                          } = {
                            type: 'tool-invocation',
                            originalToolCallId: toolCallId,
                            toolInvocation: {
                              ...toolResult,
                              state: 'result',
                            },
                          };

                          // Simulate the tool invocation state
                          dataStream.writeMessageAnnotation(
                            toolStep as unknown as JSONValue
                          );
                        }
                      );
                    },
                  });

                  return JSON.stringify(
                    steps
                      .filter((step) => step.stepType === 'tool-result')
                      .map((step) => [step.text, step.toolResults]),
                    null,
                    2
                  );
                } catch (error) {
                  console.error('Error in handoverAnalysis:', error);
                  return `Error in handoverAnalysis: ${error}`;
                }
              },
            }
          );

          const system = systemPrompt(new Date());

          console.log('🚀 ~ execute: ~ model:', model);

          try {
            const result = streamText({
              model: provider(model, {
                useSearchGrounding: true,
              }),
              messages: processedMessages as any, // TODO: fix this type
              tools: processedTools,
              system,
              // toolChoice: 'required',
              temperature: 1, // mandatory for o4-mini
              seed: 42,
              onFinish: (finish) => {
                console.log(
                  '🚀 ~ execute: ~ onFinish:',
                  finish.finishReason,
                  finish.usage
                );
              },
              onError: ({ error }) => {
                console.error("\n\nError on streamText's onError:", error);
                replyWithError(responseStream, error as Error);
              },
              experimental_repairToolCall: async ({
                toolCall,
                tools: toolsObj,
                parameterSchema,
                error,
              }) => {
                if (NoSuchToolError.isInstance(error)) {
                  return null; // do not attempt to fix invalid tool names
                }

                const tool =
                  toolsObj[toolCall.toolName as keyof typeof toolsObj];

                const { object: repairedArgs } = await generateObject({
                  model: provider(model),
                  schema: tool.parameters,
                  prompt: [
                    `The model tried to call the tool "${toolCall.toolName}"` +
                      ` with the following arguments:`,
                    JSON.stringify(toolCall.args),
                    `The tool accepts the following schema:`,
                    JSON.stringify(parameterSchema(toolCall)),
                    'Please fix the arguments.',
                  ].join('\n'),
                });

                return { ...toolCall, args: JSON.stringify(repairedArgs) };
              },
            });

            // Add search grounding to the data stream
            if (result.sources) {
              dataStream.writeMessageAnnotation(
                result.sources as unknown as JSONValue
              );
            }

            result.mergeIntoDataStream(dataStream);
          } catch (error) {
            console.error('Error in streamText:', error);
            replyWithError(responseStream, error as Error);
          }
        },
      }
    );
  } catch (error) {
    console.error('☠️ Error in handler:', error);
    replyWithError(responseStream, error as Error);
  }
});

/**
 * Get columns and their data types for a specific table
 * @param tableName The name of the table to get schema for
 * @returns Array of column information {column_name, data_type}
 */
export const getTableSchema = async (
  tableName: string[],
  notebookId: string,
  dataset: string,
  user: User
) => {
  const tableConditions = tableName
    .map((table) => `table_name LIKE '${table.split('.')[1] || table}'`)
    .join(' OR ');

  const result = await getWorkspaceQuery(
    notebookId,
    {
      query: `SELECT
        column_name,
        data_type
      FROM
        \`${dataset}\`.INFORMATION_SCHEMA.COLUMNS
      WHERE
        (${tableConditions})
        AND
        column_name NOT LIKE '_airbyte%' AND column_name NOT LIKE '_val%'
      ORDER BY
        table_name,
        ordinal_position`,
      time: +new Date(),
    },
    user
  );

  // get string from result
  const stringResult = JSON.stringify(result);
  console.log('🚀 ~ stringResult:', stringResult);

  return stringResult;
};
