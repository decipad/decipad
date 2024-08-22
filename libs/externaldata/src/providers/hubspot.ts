import { app, thirdParty } from '@decipad/backend-config';
import { z } from 'zod';
import { HubspotProvider } from './types';

const accessTokenValidator = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.union([z.literal('bearer'), z.literal('Bearer')]),
  expires_in: z.number(),
});

const userInfoValidator = z.object({
  resourceName: z.string(),
  resourceId: z.string(),
});

async function getUserInfo(
  accessToken: string
): Promise<{ resourceName: string; resourceId: string }> {
  const result = await fetch(
    `https://api.hubapi.com/oauth/v1/access-tokens/${accessToken}`,
    {
      method: 'GET',
    }
  );
  const userInfo = await result.json();
  return {
    resourceId: userInfo.hub_id.toString(),
    resourceName: userInfo.user,
  };
}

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

      try {
        const res = await fetch(this.accessTokenUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData,
        });

        const validatedResult = accessTokenValidator.parse(await res.json());
        const userInfo = userInfoValidator.parse(
          await getUserInfo(validatedResult.access_token)
        );

        return {
          accessToken: validatedResult.access_token,
          refreshToken: validatedResult.refresh_token,
          tokenType: validatedResult.token_type,
          expiresIn: validatedResult.expires_in.toString(),
          resourceId: userInfo.resourceId,
          resourceName: userInfo.resourceName,
        };
      } catch (err) {
        throw new Error(
          `Error while getting hubspot access token: ${JSON.stringify(err)}`
        );
      }
    },
    async refreshAccessToken(refreshToken: string) {
      const formData = new URLSearchParams({
        grant_type: 'refresh_token',
        client_secret: clientSecret,
        client_id: clientId,
        refresh_token: refreshToken,
      });

      const res = await fetch(this.accessTokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });
      const newToken = await res.json();

      const refreshAccessTokenRes = accessTokenValidator.parse({
        token_type: 'bearer',
        ...newToken,
      });

      return {
        accessToken: refreshAccessTokenRes.access_token,
        refreshToken: refreshAccessTokenRes.refresh_token,
        expiresIn: refreshAccessTokenRes.expires_in.toString(),
      };
    },
  };
};
