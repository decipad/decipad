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

    const newNotebookId = (
      await gqlService.mutate({
        mutation: ctx.gql`
          mutation importPad(workspaceId: "${workspace!.id}", source: $source) {
            id
          }
        `,
      })
    ).data?.importPad.id;

    await gqlService.mutate({
      mutation: ctx.gql`
        mutation updatePad(id: "${newNotebookId}", pad: { isTemplate: true }) {
          id
        }
      `,
    });
  }, 60000);

  it('searches', async () => {
    const results = await searchNotebooks('candle business');
    expect(results).toMatchInlineSnapshot();
  }, 60000);
});
