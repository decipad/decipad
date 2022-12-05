import { app } from '@decipad/config';
import { providers } from '@decipad/externaldata';
import { expectAuthenticated } from '@decipad/services/authentication';
import { getDefined } from '@decipad/utils';
import Boom from '@hapi/boom';
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyResultV2,
} from 'aws-lambda';
import { nanoid } from 'nanoid';
import { OAuth2 } from 'oauth';
import { stringify as encodeCookie } from 'simple-cookie';
import handle from '../handle';

export const handler = handle(
  async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResultV2> => {
    await expectAuthenticated(event);
    const { provider: providerName } = event.pathParameters || {};
    if (!providerName) {
      throw Boom.badRequest('missing provider');
    }

    const createProvider = providers[providerName as keyof typeof providers];

    if (!createProvider) {
      throw Boom.notFound(`Unknown provider: ${providerName}`);
    }
    const provider = createProvider();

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
    const authorizeUrl = oauth2Client.getAuthorizeUrl({
      ...provider.authorizationParams,
      scope: provider.scope,
      redirect_uri: `${config.urlBase}${
        config.apiPathBase
      }/externalkeys/${encodeURIComponent(providerName)}/callback`,
      cacheBuster: nanoid(),
    });

    // set client cookies
    const cookies = [];
    const { redirect_uri: redirectUri } = event.queryStringParameters || {};
    if (redirectUri) {
      cookies.push(
        encodeCookie({
          name: 'redirect_uri',
          value: redirectUri,
          httponly: true,
          path: '/',
        })
      );
    }

    // redirect client to provider authorize url
    return {
      statusCode: 302,
      cookies,
      headers: {
        Location: authorizeUrl,
      },
    };
  }
);
