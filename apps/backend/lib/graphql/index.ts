import { APIGatewayProxyEvent, APIGatewayProxyResult, APIGatewayProxyCallback, Context as LambdaContext } from 'aws-lambda';
import { HttpHandler } from '@architect/functions';
import createServer from './server';

type AdditionalContext = {
  additionalHeaders?: Map<string, string>
  event?: APIGatewayProxyEvent
};
type Context = LambdaContext & AdditionalContext;

export default function createHandler(): HttpHandler {
  const server = createServer();
  const handler = server.createHandler();

  return ((event: APIGatewayProxyEvent, context: Context, _callback: APIGatewayProxyCallback) => {
    const callback = (err: Error | null | undefined | string, reply: APIGatewayProxyResult | undefined) => {
      if (!err && context.additionalHeaders!.size > 0) {
        if (!reply!.headers) {
          reply!.headers = {};
        }
        for (const [key, value] of context.additionalHeaders!) {
          reply!.headers[key] = value;
        }
      }
      _callback(err, reply);
    };

    context.event = event;
    context.additionalHeaders = new Map();

    // @ts-ignore-error because architect TS defs are outdated
    event.httpMethod = event.httpMethod
      ? event.httpMethod
      // @ts-ignore-error because architect TS defs are outdated
      : event.requestContext.http.method;

    // @ts-ignore-error because architect TS defs are outdated
    event.path = event.requestContext.http.path;
    handler(event, context, callback);
  }) as HttpHandler;
}
