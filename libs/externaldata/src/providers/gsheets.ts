import { app, thirdParty } from '@decipad/backend-config';
import type { GoogleSheetProvider } from './types';
import { OAuth2 } from 'oauth';
import { HttpError } from '../utils/HttpError';
import { z } from 'zod';

export const resultValidator = z.object({
  scope: z.string(),
  token_type: z.literal('Bearer'),
  expires_in: z.number(),
});

export const gsheets = (): GoogleSheetProvider => {
  const config = thirdParty();
  return {
    id: 'gsheets',
    type: 'gsheets',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/auth',
    accessTokenUrl: 'https://accounts.google.com/o/oauth2/token',
    clientId: config.google.sheets.clientId,
    clientSecret: config.google.sheets.clientSecret,
    scope:
      'email profile openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/spreadsheets.readonly',
    authorizationParams: {
      response_type: 'code',
      access_type: 'offline',
    },
    headers: {},

    async getAccessToken(code) {
      const appConfig = app();

      const oauth2Client = new OAuth2(
        this.clientId,
        this.clientSecret,
        new URL(this.authorizationUrl).origin,
        new URL(this.authorizationUrl).pathname,
        new URL(this.accessTokenUrl).pathname,
        this.headers
      );

      return new Promise((resolve, reject) => {
        oauth2Client.getOAuthAccessToken(
          code,
          {
            grant_type: 'authorization_code',
            scope: this.scope,
            redirect_uri: `${appConfig.urlBase}${appConfig.apiPathBase}/externaldatasources/callback`,
          },
          async (err, accessToken, refreshToken, results) => {
            if (err) {
              reject(new Error(JSON.stringify(err)));
              return;
            }

            if (!accessToken) {
              reject(
                new HttpError(
                  'Authentication with third-party failed: No access token',
                  401
                )
              );
              return;
            }

            const validatedResult = resultValidator.parse(results);

            resolve({
              accessToken,
              refreshToken,
              tokenType: validatedResult.token_type,
              scope: validatedResult.scope,
              expiresAt: validatedResult.expires_in.toString(),
            });
          }
        );
      });
    },
  };
};
