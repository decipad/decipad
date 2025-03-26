/* eslint-disable camelcase */
import { ResponseStream, streamifyResponse } from 'lambda-stream';
import { CoreMessage, streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { ServerResponse } from 'http';
import { getDefined } from '@decipad/utils';

const enhanceResponseStream = (
  responseStream: ResponseStream,
  responseMetadata: {
    statusCode: number;
    headers: Record<string, string>;
  }
): ServerResponse => {
  const fake = responseStream as unknown as ServerResponse;
  Object.assign(responseStream, {
    statusCode: 200,
    statusMessage: 'OK',
    headers: {
      'Content-Type': 'text/html',
    },
    writeHead: (statusCode: number, headers: Record<string, string>) => {
      console.log('writeHead', statusCode, headers);
      responseMetadata.statusCode = statusCode;
      responseMetadata.headers = headers;
    },
  } satisfies ServerResponse);
  return responseStream;
};

export const handler = streamifyResponse(
  async (event, responseStream, context) => {
    try {
      let messages: Array<CoreMessage> = [];
      if (event.body) {
        const body = JSON.parse(event.body);
        if (body.messages) {
          messages = body.messages;
        }
      }

      const httpResponseMetadata = {
        statusCode: 200,
        headers: {
          'Content-Type': 'text/html',
        },
      };
      responseStream = awslambda.HttpResponseStream.from(
        responseStream,
        httpResponseMetadata
      );

      const openai = createOpenAI({
        apiKey: getDefined(
          process.env.OPENAI_API_KEY,
          'OPENAI_API_KEY is not defined'
        ),
      });

      const result = streamText({
        model: openai('gpt-4o-mini'),
        messages,
        onError: ({ error }) => {
          console.error(error);
          responseStream.write(`3:${JSON.stringify(error)}\n`);
          responseStream.end();
        },
      });
      // responseStream.end();
      result.pipeDataStreamToResponse(
        enhanceResponseStream(responseStream, httpResponseMetadata)
      );
    } catch (error) {
      console.error(error);
      responseStream.write(`3:${JSON.stringify(error as Error)}\n`);
    }
  }
);
