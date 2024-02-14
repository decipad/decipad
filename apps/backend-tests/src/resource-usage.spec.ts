import { limits } from '@decipad/backend-config';
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import { Workspace } from '@decipad/graphqlserver-types';
import { resourceusage } from '@decipad/services';

test('AI Usage', (ctx) => {
  let workspace: Workspace;

  beforeAll(async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());
    workspace = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createWorkspace;

    expect(workspace).toMatchObject({ name: 'Workspace 1' });
  });

  it('returns an empty record for user with no usage', async () => {
    expect(await resourceusage.getAiUsage(workspace.id)).toBe(0);
  });

  it('returns correct limits for workspace', async () => {
    expect(await resourceusage.getLimit(workspace.id)).toMatchObject({
      openai: 50,
      storage: 10,
    });
  });

  it('returns correct usage after inserting', async () => {
    await resourceusage.upsertAi(workspace.id, 'promptTokensUsed', 2000);
    await resourceusage.upsertAi(workspace.id, 'completionTokensUsed', 3000);

    expect(await resourceusage.getAiUsage(workspace.id)).toBe(
      (2000 + 3000) / limits().tokensToCredits
    );
  });
});
