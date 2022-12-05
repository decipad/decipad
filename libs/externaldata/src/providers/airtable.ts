import { thirdParty } from '@decipad/config';
import { Provider } from '.';

export const airtable = (): Provider => {
  const config = thirdParty();
  return {
    id: 'airtable',
    authorizationUrl: 'https://airtable.com/oauth2/v1/authorize',
    accessTokenUrl: 'https://airtable.com/oauth2/v1/token',
    clientId: config.airtable.api.clientId,
    clientSecret: config.airtable.api.clientSecret,
    scope: 'data.records:read',
    authorizationParams: {
      response_type: 'code',
      access_type: 'offline',
    },
    headers: {},
  };
};
