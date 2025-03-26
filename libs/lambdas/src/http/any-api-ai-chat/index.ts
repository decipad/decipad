/* eslint-disable camelcase */
import { services } from '@architect/functions';
import { getDefined } from '@decipad/utils';
import { SignatureV4 } from '@aws-sdk/signature-v4';
import { Sha256 } from '@aws-crypto/sha256-js';
import handle from '../handle';
import { APIGatewayProxyEventV2 } from 'aws-lambda';

const getChatLambdaURL = async () => {
  const { lambda_urls = {} } = (await services()) as {
    lambda_urls: Record<string, string>;
  };
  return getDefined(
    lambda_urls.AnyApiAiChatHTTPLambda,
    'Could not find chat lambda URL in the services definitions'
  );
};

const sigv4 = new SignatureV4({
  service: 'execute-api',
  region: 'eu-west-2',
  credentials: {
    accessKeyId: getDefined(
      process.env.AWS_ACCESS_KEY_ID,
      'AWS_ACCESS_KEY_ID is not set'
    ),
    secretAccessKey: getDefined(
      process.env.AWS_SECRET_ACCESS_KEY,
      'AWS_SECRET_ACCESS_KEY is not set'
    ),
    sessionToken: getDefined(
      process.env.AWS_SESSION_TOKEN,
      'AWS_SESSION_TOKEN is not set'
    ),
  },
  sha256: Sha256,
});

const getHeaders = (headers: APIGatewayProxyEventV2['headers']) => {
  return Object.fromEntries(
    Object.entries(headers).filter(([key]) => !key.startsWith('x-forwarded-'))
  );
};

const getSignedURL = async (event: APIGatewayProxyEventV2, apiUrl: URL) => {
  console.log('sigining event', event);
  return sigv4.sign({
    ...event,
    method: event.requestContext.http.method,
    headers: {
      ...getHeaders(event.headers),
      host: apiUrl.host,
    },
    hostname: apiUrl.hostname,
    path: apiUrl.pathname,
    protocol: apiUrl.protocol,
  });
};

export const handler = handle(async (event) => {
  const chatURL = await getChatLambdaURL();

  if (!event.headers['X-Amz-Signature']) {
    const signedURL = await getSignedURL(event, new URL(chatURL));
    return {
      statusCode: 200,
      body: JSON.stringify(signedURL),
    };
  }

  return {
    statusCode: 200,
    body: 'Hey!',
  };
});
