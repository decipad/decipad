import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import { Workspace } from '@decipad/graphqlserver-types';
import { ensureGraphqlResponseIsErrorFree } from './utils/ensureGraphqlResponseIsErrorFree';
import * as oauth from '../../../libs/services/src/oauth';

test('OAuth token creation and retrieval', (ctx) => {
  let workspace: Workspace;

  beforeAll(async () => {
    const auth = await ctx.auth();
    const client = ctx.graphql.withAuth(auth);

    workspace = (
      await ensureGraphqlResponseIsErrorFree(
        client.mutate({
          mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
        })
      )
    ).data.createWorkspace;

    expect(workspace).toMatchObject({
      id: expect.any(String),
      name: 'Workspace 1',
    });
  });

  it('returns empty object when no integrations are present', async () => {
    await expect(oauth.getWorkspaceTokens(workspace.id)).resolves.toMatchObject(
      {}
    );
  });

  it('can create an integration', async () => {
    expect(async () =>
      oauth.insertAccessToken({
        id: 'my-integration',
        workspace_id: workspace.id,
        access_token: 'token',
        provider: 'notion',
      })
    ).not.toThrow();
  });

  it('cannot create ingration with invalid workspace id', async () => {
    await expect(() =>
      oauth.insertAccessToken({
        id: 'my-integration',
        workspace_id: 'not a workspace id',
        access_token: 'token',
        provider: 'notion',
      })
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `"No workspace with id: 'not a workspace id'"`
    );
  });

  it('returns correctly mapped access tokens', async () => {
    await expect(oauth.getWorkspaceTokens(workspace.id)).resolves.toMatchObject(
      { notion: 'token' }
    );
  });
});
