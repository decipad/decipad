import { ExternalKeyRecord } from '@decipad/backendtypes';
import { app, thirdParty as thirdPartyConfig } from '@decipad/config';
import { providers } from '@decipad/externaldata';
import { expectAuthenticated } from '@decipad/services/authentication';
import {
  APIGatewayProxyEventQueryStringParameters,
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyResultV2 as HttpResponse,
} from 'aws-lambda';
import { nanoid } from 'nanoid';
import { OAuth2 } from 'oauth';
import { parse as decodeCookie } from 'simple-cookie';
import Boom from '@hapi/boom';
import tables from '@decipad/tables';
import getDefined from '../../common/get-defined';
import timestamp from '../../common/timestamp';
import handle from '../handle';
import { HttpError } from '../HttpError';

export const handler = handle(
  async (event: APIGatewayProxyEvent): Promise<HttpResponse> => {
    const [{ user }] = await expectAuthenticated(event);

    const { provider: providerName } = event.pathParameters || {};
    if (!providerName) {
      throw Boom.badRequest('missing provider');
    }
    const createProvider = providers[providerName];
    if (!createProvider) {
      throw Boom.notFound(`Unknown provider: ${providerName}`);
    }
    const provider = createProvider();

    const cookies = event.cookies?.map((c) => decodeCookie(c));
    const { code } =
      event.queryStringParameters as APIGatewayProxyEventQueryStringParameters;
    if (!code) {
      throw Boom.badRequest('missing code');
    }
    const authorizationUrl = new URL(provider.authorizationUrl);
    const getThirdPartyBaseUrlFromHeaders =
      provider.id === 'testdatasource' &&
      event.headers['x-use-third-party-test-server'];
    const basePath = getThirdPartyBaseUrlFromHeaders
      ? getDefined(event.headers['x-use-third-party-test-server'])
      : authorizationUrl.origin;
    const authorizePath = authorizationUrl.pathname;
    const accessTokenPath = new URL(provider.accessTokenUrl).pathname;
    const oauth2Client = new OAuth2(
      provider.clientId,
      provider.clientSecret,
      basePath,
      authorizePath,
      accessTokenPath,
      provider.headers || {}
    );

    const config = app();
    return new Promise((resolve, reject) => {
      oauth2Client.getOAuthAccessToken(
        code,
        {
          grant_type: 'authorization_code',
          scope: provider.scope,
          redirect_uri: `${config.urlBase}${
            config.apiPathBase
          }/externalkeys/${encodeURIComponent(providerName)}/callback`,
        },
        async (err, accessToken, refreshToken, results) => {
          if (err) {
            reject(err);
          } else if (!accessToken) {
            reject(
              new HttpError(
                'authentication with third-party failed: no access token',
                401
              )
            );
          } else {
            // eslint-disable-next-line camelcase
            const { scope, token_type = 'Bearer' } = results;
            if (scope && scope !== provider.scope) {
              reject(
                new HttpError(
                  `authentication with third-party failed: scope should be ${provider.scope}`,
                  401
                )
              );
              return;
            }
            const keyRecord: ExternalKeyRecord = {
              id: nanoid(),
              provider: providerName,
              user_id: user.id,
              // eslint-disable-next-line camelcase
              token_type,
              scope,
              access_token: accessToken,
              refresh_token: refreshToken,
              createdAt: timestamp(),
              expiresAt:
                timestamp() +
                (Number(results.expires_in) ||
                  thirdPartyConfig().defaultTokenExpirationSeconds),
            };
            const data = await tables();
            await data.externalkeys.create(keyRecord);

            const redirectUri = cookies?.find(
              (c) => c.name === 'redirect_uri'
            )?.value;

            // redirect user back to where they were
            resolve({
              statusCode: 302,
              headers: {
                Location: decodeURIComponent(redirectUri || '/'),
              },
            });
          }
        }
      );
    });
  }
);
