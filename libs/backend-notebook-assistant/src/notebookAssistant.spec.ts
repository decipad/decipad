/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../backend-test-sandbox/src';
import { notebookAssistant } from './notebookAssistant';
import template from './__fixtures__/candle-business.json';
import stringify from 'json-stringify-safe';

test('searchTemplates', async (ctx) => {
  let newNotebookId: string;
  beforeAll(async () => {
    const gqlService = ctx.graphql.withAuth(await ctx.auth());
    const workspace = (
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

    const source = Buffer.from(stringify(template), 'utf-8').toString('base64');

    newNotebookId = (
      await gqlService.mutate({
        mutation: ctx.gql`
          mutation {
            importPad(workspaceId: "${workspace!.id}", source: "${source}") {
              id
            }
          }
        `,
      })
    ).data?.importPad.id;
  }, 120000);

  it('can change the name of a table', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'change title to Stop a Candle Business'
    );
    expect(results).toMatchInlineSnapshot();
  }, 120000);
});
