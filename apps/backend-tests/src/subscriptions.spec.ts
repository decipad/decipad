/* eslint-env jest */
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import { permissions, subscriptions } from '@decipad/services';
import { getDefined } from '@decipad/utils';

test('Subscription edges', (ctx) => {
  let userId = '';
  let workspaceId = '';

  beforeAll(async () => {
    const user = await ctx.auth();
    userId = getDefined(user.user?.id);
  });

  it('can create free workspace if user doesnt have one', async () => {
    await expect(
      permissions.queryAccessibleResources({
        userId,
        resourceType: 'workspaces',
        parentResourceUri: null,
      })
    ).resolves.toHaveLength(0);

    const client = ctx.graphql.withAuth(await ctx.auth());
    const { createWorkspace } = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Free Workspace" }) {
              id
            }
          }
        `,
      })
    ).data;

    expect(createWorkspace.id).toBeDefined();

    workspaceId = createWorkspace.id;
  });

  it('cannot create another free workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await expect(
      client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Free Workspace" }) {
              id
            }
          }
        `,
      })
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `"Users cannot create new workspaces directly"`
    );
  });

  it.todo(
    'can create a new free workspace if upgraded previous free one',
    async () => { }
  );
});
