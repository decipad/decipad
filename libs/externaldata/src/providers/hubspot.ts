import { app, thirdParty } from '@decipad/backend-config';
import { z } from 'zod';
import { Client } from '@hubspot/api-client';
import { HubspotProvider } from './types';

const resultValidator = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.union([z.literal('bearer'), z.literal('Bearer')]),
  expires_in: z.number(),
});

export const hubspot = (): HubspotProvider => {
  const {
    hubspot: { clientId, authScope, clientSecret },
  } = thirdParty();
  return {
    id: 'hubspot',
    type: 'hubspot',
    authorizationUrl: 'https://app-eu1.hubspot.com/oauth/authorize',
    accessTokenUrl: 'https://api.hubapi.com/oauth/v1/token',
    clientId,
    clientSecret,
    scope: authScope,
    authorizationParams: {
      response_type: 'code',
    },
    headers: {},
    async getAccessToken(code) {
      const appConfig = app();

      const formData = new URLSearchParams({
        grant_type: 'authorization_code',
        redirect_uri: `${appConfig.urlBase}${appConfig.apiPathBase}/externaldatasources/callback`,
        client_secret: clientSecret,
        client_id: clientId,
        code,
      });

      console.log('====== code: ', code);

      try {
        const res = await fetch(this.accessTokenUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData,
        });

        const validatedResult = resultValidator.parse(await res.json());

        console.log('>>>>>>>>>>>>>>>>. access_token: ', validatedResult);

        const hubspotClient = new Client({
          accessToken: validatedResult.access_token,
        });

        console.log('--------------------- hubspot client: ');

        // const currentUser = await hubspotClient.oauth.accessTokensApi.get(
        //   this.accessTokenUrl
        // );

        // console.log(
        //   '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> current HubspotUser: ',
        //   currentUser
        // );

        return {
          accessToken: validatedResult.access_token,
          refreshToken: validatedResult.refresh_token,
          tokenType: validatedResult.token_type,
          expiresIn: validatedResult.expires_in.toString(),
          scope: undefined,
          resourceId: 'whatevs', //validatedRes.workspace_id,
          resourceName: 'whatever', //validatedRes.workspace_name,
        };
      } catch (err) {
        console.log(err);
        throw new Error('Error while getting hubspot access token');
      }
    },
  };
};
