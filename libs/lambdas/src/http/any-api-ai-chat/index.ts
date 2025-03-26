/* eslint-disable camelcase */
import { services } from '@architect/functions';
import { getDefined } from '@decipad/utils';
import handle from '../handle';

const getChatLambdaURL = async () => {
  const { lambda_urls = {} } = (await services()) as {
    lambda_urls: Record<string, string>;
  };
  return getDefined(
    lambda_urls.AnyApiAiChatHTTPLambda,
    'Could not find chat lambda URL in the services definitions'
  );
};

export const handler = handle(async (event) => {
  const isFromAPIGateway = event.requestContext.apiId !== undefined;
  if (!isFromAPIGateway) {
    const chatURL = await getChatLambdaURL();
    return {
      statusCode: 200,
      body: chatURL,
    };
  }

  return {
    statusCode: 200,
    body: 'Hey from the function URL!',
  };
});
