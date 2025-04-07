/* eslint-disable camelcase */
import { Message } from '@ai-sdk/ui-utils';
import { ResponseStream, streamifyResponse } from 'lambda-stream';
import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createDeepInfra } from '@ai-sdk/deepinfra';
import { createVertex } from '@ai-sdk/google-vertex';
import { getDefined } from '@decipad/utils';
import { enhanceResponseStream } from './enhanceResponseStream';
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
  system,
  tools,
} from 'libs/ai-shared/src/tools';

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

    console.log(body);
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

    console.log('Full messages: ', messages);
    // log last message
    console.log('🚀 ~ messages:', messages[messages.length - 1]);

    const provider = providerConstructor();

    const allTools = {
      ...tools,
      ...toolsRequiringConfirmation,
    };
    const [processedMessages, processedTools] = await processToolCalls(
      {
        messages,
        dataStream: {
          // TODO use pipeDataStreamToResponse instead see: https://sdk.vercel.ai/docs/reference/ai-sdk-ui/pipe-data-stream-to-response#example
          writeData: (data: any) => {
            console.log('🚀 ~ dataStream writeData:', data);
          },
          writeMessageAnnotation: (data: any) => {
            console.log('🚀 ~ dataStream writeMessageAnnotation:', data);
          },
          writeSource: (data: any) => {
            console.log('🚀 ~ dataStream writeSource:', data);
          },
          merge: () => {},
          onError: (error) => {
            console.error(error);
            replyWithError(responseStream, error as Error);
            return 'Error';
          },
          write: () => {},
        },
        tools: allTools,
      },
      {
        // Tools that require confirmation
        confirmSaveData: async ({ varName }) =>
          `You may now safely call saveData with varName=${varName}`,
      },
      {
        // Tools that are automatically executed in the backend
        getSchema: async ({ tableNames }) => {
          try {
            const [authUser] = await expectAuthenticated(event);
            console.log('🚀 ~ execute: ~ getSchema:', tableNames);
            const data = await getTableSchema(
              tableNames,
              body.notebookId,
              'workspaces_' +
                (await getWorkspace(body.notebookId, authUser.user)),
              authUser.user
            );
            return data;
          } catch (error) {
            console.error('Error in getSchema:', error);
            return 'Error in getSchema: ' + error;
          }
        },
      }
    );

    const result = streamText({
      model: provider(model),
      messages: processedMessages,
      tools: processedTools,
      system,
      seed: 42,
      onError: ({ error }) => {
        console.error(error);
        replyWithError(responseStream, error as Error);
      },
    });

    // pipe result to response stream
    result.pipeDataStreamToResponse(
      enhanceResponseStream(responseStream, httpResponseMetadata)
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
