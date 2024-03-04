import { OAuthTokensRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';

export async function insertAccessToken(
  record: OAuthTokensRecord
): Promise<void> {
  const data = await tables();

  const workspace = await data.workspaces.get({ id: record.workspace_id });
  if (workspace == null) {
    throw new Error(`No workspace with id: '${record.workspace_id}'`);
  }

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
