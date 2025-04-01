/* eslint-disable camelcase */
import { ResponseStream, streamifyResponse } from 'lambda-stream';
import { CoreMessage, streamText, tool } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createDeepInfra } from '@ai-sdk/deepinfra';
import { createVertex } from '@ai-sdk/google-vertex';
import { getDefined } from '@decipad/utils';
import { enhanceResponseStream } from './enhanceResponseStream';
import { badRequest, boomify, notFound } from '@hapi/boom';
import { HttpResponseStream } from './HttpResponseStream';
import { expectAuthenticated } from '@decipad/services/authentication';
import { z } from 'zod';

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

  try {
    await expectAuthenticated(event);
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
    let messages: Array<CoreMessage> = [];
    if (event.body) {
      const body = JSON.parse(
        event.isBase64Encoded
          ? Buffer.from(event.body, 'base64').toString()
          : event.body
      );
      if (body.messages) {
        messages = body.messages;
      }
    }

    const provider = providerConstructor();

    const result = streamText({
      model: provider(model),
      messages,
      system: `When the user asks for data, you should use the getData tool.`,
      tools: {
        // TODO: Remove this and apply proper tools abstraction see: https://sdk.vercel.ai/cookbook/next/human-in-the-loop#create-utility-functions
        getData: tool({
          parameters: z.object({
            varName: z.string().describe('The name of the variable'),
          }),
          // ,
          // execute: async ({ varName }) => {
          //   const data = await getDataSource(varName);
          //   return data;
          // },
        }),
        weather: tool({
          description: 'Get the weather in a location',
          parameters: z.object({
            location: z
              .string()
              .describe('The location to get the weather for'),
          }),
          execute: async ({ location }) => ({
            location,
            temperature: 72 + Math.floor(Math.random() * 21) - 10,
          }),
        }),
      },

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
