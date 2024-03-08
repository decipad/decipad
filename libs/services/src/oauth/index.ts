import { thirdParty } from '@decipad/backend-config';
import { OAuthTokensRecord, WorkspaceRecord } from '@decipad/backendtypes';
import tables, { timestamp } from '@decipad/tables';
import Boom from '@hapi/boom';
import { nanoid } from 'nanoid';
import { z } from 'zod';

const FIVE_MINUTES = 60 * 5;

async function workspaceOrThrow(workspaceId: string): Promise<WorkspaceRecord> {
  const data = await tables();

  const workspace = await data.workspaces.get({ id: workspaceId });
  if (workspace == null) {
    throw new Error(`No workspace with id: '${workspaceId}'`);
  }

  return workspace;
}

export async function createSecret(workspaceId: string): Promise<string> {
  const data = await tables();
  await workspaceOrThrow(workspaceId);

  const secret = nanoid();

  await data.oauthsecrets.put({
    id: secret,
    resource_id: workspaceId,
    expires: timestamp() + FIVE_MINUTES,
  });

  return secret;
}

export async function getResourceIdFromSecret(secret: string): Promise<string> {
  const data = await tables();

  const secretRecord = await data.oauthsecrets.get({ id: secret });
  if (secretRecord == null) {
    throw new Error('This secret doesnt exist or has expired');
  }

  if (secretRecord.expires < timestamp()) {
    throw new Error('This secret doesnt exist or has expired');
  }

  await workspaceOrThrow(secretRecord.resource_id);

  return secretRecord.resource_id;
}

export async function insertAccessToken(
  record: OAuthTokensRecord
): Promise<void> {
  const data = await tables();
  await workspaceOrThrow(record.workspace_id);

  return data.oauthtokens.put(record);
}

type WorkspaceTokens = Partial<Record<OAuthTokensRecord['provider'], string>>;

/**
 * Maps OAuth providers to their respective tokens
 *
 * @todo
 * Allow multiple access tokens per workspace for the same integration.
 * There is a limitation to only map 1 provider to 1 access token, so you
 * can't have multiple notion workspaces in 1 deci workspace.
 */
export async function getWorkspaceTokens(
  workspaceId: string
): Promise<WorkspaceTokens> {
  const data = await tables();

  const { Items: providers } = await data.oauthtokens.query({
    IndexName: 'byWorkspace',
    KeyConditionExpression: 'workspace_id = :workspace_id',
    ExpressionAttributeValues: {
      ':workspace_id': workspaceId,
    },
  });

  const mappedTokens: WorkspaceTokens = {};

  for (const provider of providers) {
    if (provider.provider in mappedTokens) {
      // TODO: Here is the restriction, skip over
      // duplicate tokens.
      continue;
    }

    mappedTokens[provider.provider] = provider.access_token;
  }

  return mappedTokens;
}

const NOTION_TOKEN_URL = 'https://api.notion.com/v1/oauth/token';

const notionResponseValidator = z.object({
  access_token: z.string(),
  bot_id: z.string(),
});

type GetAccessTokenProps = Readonly<{
  code: string;
}>;

/**
 * Gets the notion resposne to getting a users access token.
 *
 * Notion uses Basic Authorization `user:password` and not a bearer token
 *
 * @throws if the request is not successful.
 */
async function getNotionAccessToken({
  code,
}: GetAccessTokenProps): Promise<z.infer<typeof notionResponseValidator>> {
  const res = await fetch(NOTION_TOKEN_URL, {
    method: 'POST',

    headers: {
      Authorization: `${thirdParty().oauth.notion.clientId}:${
        thirdParty().oauth.notion.secret
      }`,
    },

    body: JSON.stringify({
      grant_type: 'authorization_code',
      redirect_uri: thirdParty().oauth.redirectUrl,

      code,
    }),
  });

  if (!res.ok) {
    throw Boom.badRequest();
  }

  const jsonRes = await res.json();

  const parsedRes = notionResponseValidator.safeParse(jsonRes);
  if (!parsedRes.success) {
    throw Boom.internal(
      'Notion returned a bad result, or we are parsing it wrong'
    );
  }

  return parsedRes.data;
}

export async function getAccessToken(
  provider: OAuthTokensRecord['provider'],
  props: GetAccessTokenProps
) {
  switch (provider) {
    case 'notion':
      return getNotionAccessToken(props);
  }
}
