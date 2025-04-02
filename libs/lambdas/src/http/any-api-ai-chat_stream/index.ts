/* eslint-disable camelcase */
import { Message } from '@ai-sdk/ui-utils';
import { ResponseStream, streamifyResponse } from 'lambda-stream';
import {
  createDataStreamResponse,
  pipeDataStreamToResponse,
  streamText,
  tool,
} from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createDeepInfra } from '@ai-sdk/deepinfra';
import { createVertex } from '@ai-sdk/google-vertex';
import { getDefined } from '@decipad/utils';
import { enhanceResponseStream } from './enhanceResponseStream';
import { badRequest, boomify, notFound } from '@hapi/boom';
import { HttpResponseStream } from './HttpResponseStream';
import { expectAuthenticated } from '@decipad/services/authentication';
import { z } from 'zod';
import {
  getWorkspace,
  getWorkspaceQuery,
} from 'libs/backend-data-lake/src/utils/workspace';
import { User } from '@decipad/backendtypes';
import { processToolCalls } from 'libs/ai-shared/src/utils';
import {
  toolsRequiringConfirmation,
  system,
  toolsFrontendAutomatic,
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
        getWeatherInformation: async ({ city }) => {
          const conditions = ['sunny', 'cloudy', 'rainy', 'snowy'];
          return `The weather in ${city} is ${
            conditions[Math.floor(Math.random() * conditions.length)]
          }.`;
        },
      },
      {
        // Tools that are automatically executed in the backend
        getSchema: async ({ tableNames }) => {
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

    // const result = textResult.mergeIntoDataStream(dataStream);

    // const result = streamText({
    //   model: provider(model),
    //   messages,
    //   seed: 42,
    //   system,
    //   tools: {
    //     // TODO: Remove this and apply proper tools abstraction see: https://sdk.vercel.ai/cookbook/next/human-in-the-loop#create-utility-functions
    //     getData: tool({
    //       description:
    //         "Get data from a table. Always call getSchema before calling this tool if you don't have all the schema information you need. This may return an error in this case fix the query and call this tool again.",
    //       parameters: z.object({
    //         query: z
    //           .string()
    //           .describe(
    //             'A formatted query to execute. Add a small description as SQL comment at the beginning of the query, you are allowed to use SQL comments.'
    //           ),
    //         varName: z.string().describe('The name of the variable'),
    //       }),
    //     }),
    //     getSchema: tool({
    //       description: 'Get the schema of the tables',
    //       parameters: z.object({
    //         tableNames: z
    //           .array(z.string())
    //           .describe('The name of the tables to get the schema for'),
    //       }),
    //       execute: async ({ tableNames }) => {
    //         console.log('🚀 ~ execute: ~ getSchema:', tableNames);
    //         const data = await getTableSchema(
    //           tableNames,
    //           body.notebookId,
    //           'workspaces_' +
    //             (await getWorkspace(body.notebookId, authUser.user)),
    //           authUser.user
    //         );
    //         return data;
    //       },
    //     }),
    //   },

    //   onError: ({ error }) => {
    //     console.error(error);
    //     replyWithError(responseStream, error as Error);
    //   },
    // });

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
