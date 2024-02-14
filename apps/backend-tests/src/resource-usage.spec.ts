import { limits } from '@decipad/backend-config';
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import { Workspace } from '@decipad/graphqlserver-types';
import { resourceusage } from '@decipad/services';

test('AI Usage', (ctx) => {
  let workspace: Workspace;
  let secondWorkspace: Workspace;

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

    secondWorkspace = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 2" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createWorkspace;

    expect(secondWorkspace).toMatchObject({ name: 'Workspace 2' });
  });

  it('returns an empty record for user with no usage', async () => {
    expect(await resourceusage.getAiUsage(workspace.id)).toBe(0);
  });

  it('returns 0 remaining credits if no extra credits were purchased', async () => {
    expect(await resourceusage.getRemainingExtraCredits(workspace.id)).toBe(0);
  });

  it('returns correct limits for workspace', async () => {
    expect(await resourceusage.getLimit(workspace.id)).toMatchObject({
      openai: 50,
      storage: 10,
    });
  });

  it('returns correct usage after inserting', async () => {
    await resourceusage.updateWorkspaceAndUserAi({
      workspaceId: workspace.id,
      usage: {
        completion_tokens: 2000,
        prompt_tokens: 3000,
        total_tokens: 5000,
      },
    });

    expect(await resourceusage.getAiUsage(workspace.id)).toBe(
      (2000 + 3000) / limits().tokensToCredits
    );
  });

  it(`allows the user to go over their limit,
    to avoid errors such as: 49.9 / 50 used,
    but user being unable to use the last 0.1`, async () => {
    // This is exageratted, but technically possible.
    // In reality the overflow would never be this big.
    await resourceusage.upsertAi(
      workspace.id,
      'completionTokensUsed',
      100000000
    );

    expect(await resourceusage.getAiUsage(workspace.id)).toBe(50);

    expect(
      await resourceusage.hasReachedLimit('openai', workspace.id)
    ).toBeTruthy();
  });

  it('returns 0 for extra AI credits, if user has purchased none', async () => {
    expect(await resourceusage.getRemainingExtraCredits(workspace.id)).toBe(0);
  });

  it('allows user to spend more credits if they buy credits', async () => {
    await resourceusage.insertExtraAi(workspace.id, 50);

    expect(
      await resourceusage.getUsageRecord(
        '/openai/extra-credits/null/workspaces',
        workspace.id
      )
    ).toMatchObject({
      createdAt: expect.any(Number),
      id: expect.any(String),
      consumption: 0,
      originalAmount: 50,
    });

    expect(
      await resourceusage.hasReachedLimit('openai', workspace.id)
    ).toBeFalsy();
  });

  it('can spend all extra credits', async () => {
    await resourceusage.upsertAi(
      workspace.id,
      'completionTokensUsed',
      20 * limits().tokensToCredits
    );

    expect(await resourceusage.getUsage(workspace.id)).toMatchObject({
      openai: 50 + 20,
    });

    await resourceusage.upsertAi(
      workspace.id,
      'promptTokensUsed',
      40 * limits().tokensToCredits
    );

    expect(
      await resourceusage.hasReachedLimit('openai', workspace.id)
    ).toBeTruthy();
    expect(await resourceusage.getAiUsage(workspace.id)).toBe(100);
  });

  it('Edge case: Can buy multiple extra AI credits and use them all', async () => {
    await resourceusage.insertExtraAi(secondWorkspace.id, 50);
    await resourceusage.insertExtraAi(secondWorkspace.id, 25);

    expect(await resourceusage.getLimit(secondWorkspace.id)).toMatchObject({
      openai: 50 + 50 + 25,
      openaiExtraCredits: 75,
    });
  });
});
