import { app, thirdParty } from '@decipad/backend-config';
import { HubspotProvider } from './types';

export const hubspot = (): HubspotProvider => {
  const config = thirdParty();
  return {
    id: 'hubspot',
    type: 'hubspot',
    authorizationUrl: 'https://app-eu1.hubspot.com/oauth/authorize',
    accessTokenUrl: 'https://api.hubapi.com/oauth/v1/token',
    clientId: config.hubspot.clientId,
    clientSecret: config.hubspot.clientSecret,
    scope: config.hubspot.authScope,
    authorizationParams: {
      response_type: 'code',
    },
    headers: {},
    async getAccessToken(code) {
      const a = app();

      const formData = new URLSearchParams({
        grant_type: 'authorization_code',
        redirect_uri: `${a.urlBase}${a.apiPathBase}/externaldatasources/callback`,
        client_secret: config.hubspot.clientSecret,
        client_id: config.hubspot.clientId,
        code,
      });

      const res = await fetch(this.accessTokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      const { access_token, refresh_token, token_type, expires_in } =
        await res.json();

      return {
        accessToken: access_token, //validatedRes.access_token,
        refreshToken: refresh_token,
        tokenType: token_type,
        expiresIn: expires_in,
        scope: config.hubspot.authScope,
      };
    },
  };
};
