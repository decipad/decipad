import { AWSLambda as SentryAWSLambda } from '@sentry/serverless';
import { HttpResponse } from '@architect/functions';
import { Context, Handler } from 'aws-lambda';
import { boomify } from '@hapi/boom';
import { WSRequest } from '@decipad/backendtypes';
import { monitor as monitorConfig } from '@decipad/config';
import meta from '@decipad/meta';
import { noop } from '@decipad/utils';

type TraceOptions = Partial<{
  tracesSampleRate: number;
}>;

const {
  sentry: { dsn: sentryDSN },
} = monitorConfig();

const sentryInitOptions = {
  dsn: sentryDSN,
  tracesSampleRate: 1,
  environment: process.env.SENTRY_ENVIRONMENT,
  release: meta().version,
};

const sentryInitialized = false;

const lastHandlerOptions = {
  rethrowAfterCapture: !!sentryDSN,
  callbackWaitsForEmptyEventLoop: false,
  captureTimeoutWarning: true,
};

function handleErrors(handle: Handler): Handler {
  return SentryAWSLambda.wrapHandler(
    async (event: WSRequest, context: Context): Promise<HttpResponse> => {
      try {
        const returnValue = await handle(event, context, noop);
        if (!returnValue) {
          return { statusCode: 200 };
        }
        return returnValue;
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Error caught', err);
        const error = boomify(err as Error);
        if (error.isServer) {
          SentryAWSLambda.captureException(error);
        }
        return {
          statusCode: error.output.statusCode,
        };
      }
    },
    lastHandlerOptions
  );
}

export const trace = (handle: Handler, options: TraceOptions = {}): Handler => {
  if (sentryDSN && !sentryInitialized) {
    SentryAWSLambda.init({ ...sentryInitOptions, ...options });
  }
  return handleErrors(handle);
};
