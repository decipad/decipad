/* eslint-disable camelcase */
import { Message } from '@ai-sdk/ui-utils';
import { ResponseStream, streamifyResponse } from 'lambda-stream';
import { pipeDataStreamToResponse, streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createDeepInfra } from '@ai-sdk/deepinfra';
import { createVertex } from '@ai-sdk/google-vertex';
import { createGroq } from '@ai-sdk/groq';
import { getDefined } from '@decipad/utils';
import { badRequest, boomify, notFound } from '@hapi/boom';
import { HttpResponseStream } from './HttpResponseStream';
import { expectAuthenticated } from '@decipad/services/authentication';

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
  googleVertex: () =>
    createVertex({
      googleAuthOptions: {
        credentials: JSON.parse(
          Buffer.from(
            getDefined(
              process.env.GOOGLE_VERTEX_API_KEY,
              'GOOGLE_VERTEX_API_KEY is not defined'
            ),
            'base64'
          ).toString('utf-8')
        ),
      },
    }),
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
          role: 'system',
          content: body.data.context,
          id: 'context-system-message',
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
    };

    // Select tools based on mode
    const selectedTools =
      body.data?.mode === 'data-mode'
        ? { ...dataRelatedTools, ...toolsRequiringConfirmation }
        : { ...tools, ...toolsRequiringConfirmation };

    // const selectedTools = orchestratorTools;

    const [authUser] = await expectAuthenticated(event);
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
              replyMessage: async (args) => args,
              // @ts-expect-error TODO: fix this type
              planNotebookSteps: async (args) => {
                return args;
              },
              // @ts-expect-error TODO: fix this type
              thinkAboutStep: async (args) => args,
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
            }
          );

          const system = systemPrompt(new Date(), workspaceId);
          console.info('🚀 ~ execute: ~ system:', system);

          const result = streamText({
            model: provider(model),
            messages: processedMessages as any, // TODO: fix this type
            tools: processedTools,
            system,
            // toolChoice: 'required',
            seed: 42,
            onFinish: (finish) => {
              console.log('🚀 ~ execute: ~ onFinish:', finish);
            },
            onError: ({ error }) => {
              console.error("\n\nError on streamText's onError:", error);
              replyWithError(responseStream, error as Error);
            },
          });

          if (result && 'mergeIntoDataStream' in result)
            result.mergeIntoDataStream(dataStream);
        },
      }
    );
  } catch (error) {
    console.error(error);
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
