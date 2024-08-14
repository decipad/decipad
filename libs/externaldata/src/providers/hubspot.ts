import { app, thirdParty } from '@decipad/backend-config';
import { HubspotProvider } from './types';

export const hubspot = (): HubspotProvider => {
  const config = thirdParty();
  return {
    id: 'hubspot',
    type: 'hubspot',
    authorizationUrl: 'https://app-eu1.hubspot.com/oauth/authorize',
    accessTokenUrl: '',
    clientId: config.notion.clientId,
    clientSecret: config.notion.clientSecret,
    scope: config.hubspot.authScope,
    authorizationParams: {
      response_type: 'code',
    },
    headers: {},
    async getAccessToken(code) {
      const a = app();

      const base64Credentials = Buffer.from(
        `${config.hubspot.clientId}:${config.hubspot.clientSecret}`
      ).toString('base64');

      const res = await fetch(this.accessTokenUrl, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${base64Credentials}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          redirect_uri: `${a.urlBase}${a.apiPathBase}/externaldatasources/callback`,
          code,
        }),
      });

      console.log('res: ', res);

      //const validatedRes = res.json();

      return {
        accessToken: '', //validatedRes.access_token,
        tokenType: 'Bearer',
        resourceId: '', // validatedRes.workspace_id,
        resourceName: '', //validatedRes.workspace_name,

        refreshToken: undefined,
        scope: undefined,
      };
    },
  };
};
