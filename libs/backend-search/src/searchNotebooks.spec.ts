/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../backend-test-sandbox/src';
import { searchNotebooks } from './searchNotebooks';

test('searchNotebooks', async (ctx) => {
  let workspace;
  beforeAll(async () => {
    const gqlService = ctx.graphql.withAuth(await ctx.auth());
    workspace = (
      await gqlService.mutate({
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
  }, 60000);

  it('searches', async () => {
    const results = await searchNotebooks('give me an introduction to decipad');
    expect(results).toMatchInlineSnapshot();
  }, 60000);
});
