import { thirdParty } from '@decipad/backend-config';
import { Provider } from '.';

export const notion = (): Provider => {
  const config = thirdParty();
  return {
    id: 'notion',
    authorizationUrl: 'https://api.notion.com/v1/oauth/authorize',
    accessTokenUrl: 'https://api.notion.com/v1/oauth/token',
    clientId: config.notion.clientId,
    clientSecret: config.notion.clientSecret,
    scope: '',
    authorizationParams: {
      response_type: 'code',
    },
    headers: {},
    callbackHeaders: {
      Authorization: `Basic ${config.notion.clientId}:${config.notion.clientSecret}`,
    },
  };
};
