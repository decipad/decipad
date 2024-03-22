import { app, thirdParty } from '@decipad/backend-config';
import { Provider } from '.';
import fetch from 'node-fetch';

type NotionAccessTokenResponse = {
  access_token: string;
  bot_id: string;
  workspace_icon: string;
  workspace_id: string;
  workspace_name: string;
};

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
    dataHeaders: {
      'Notion-Version': '2022-06-28',
    },

    async getAccessToken(code) {
      const a = app();

      const base64Credentials = Buffer.from(
        `${config.notion.clientId}:${config.notion.clientSecret}`
      ).toString('base64');

      const res = await fetch(this.accessTokenUrl, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${base64Credentials}`,
          'Content-Type': 'application/json',
          'Notion-Version': '2022-06-28',
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          redirect_uri: `${a.urlBase}${a.apiPathBase}/externaldatasources/callback`,
          code,
        }),
      });

      const jsonRes = (await res.json()) as NotionAccessTokenResponse;

      return {
        accessToken: jsonRes.access_token,
        refreshToken: undefined,
        resourceName: jsonRes.workspace_name,
      };
    },

    specialRequests: {
      search: () => [
        'https://api.notion.com/v1/search',
        {
          method: 'POST',
          body: JSON.stringify({
            page_size: 100,
            filter: {
              value: 'database',
              property: 'object',
            },
          }),
        },
      ],
    },
  };
};
