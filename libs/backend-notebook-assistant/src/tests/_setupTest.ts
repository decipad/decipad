import stringify from 'json-stringify-safe';
import { TestContext } from '@decipad/backend-test-sandbox';
import template from '../__fixtures__/simplest.json';

interface AfterRunResults {
  notebookId: string;
}

type AfterRunCallback = (results: AfterRunResults) => void;

export const setupTest = (ctx: TestContext, afterRun: AfterRunCallback) => {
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

    const newNotebookId = (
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

    afterRun({ notebookId: newNotebookId });
  }, 120000);
};
