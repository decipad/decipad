/* eslint-disable jest/expect-expect */
/* eslint-disable jest/no-done-callback */
/* eslint-env jest */
import { Pad, Workspace } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { testWithSandbox as test } from '../../../backend-test-sandbox/src';
import command from './notebook';
import notebookEncodedUpdate from './__fixtures__/01-notebook-encoded-update.json';

test('notebook command', (ctx) => {
  let workspace: Workspace;
  let pad: Pad;
  beforeAll(async () => {
    const authRes = await ctx.auth();
    const client = ctx.graphql.withAuth(authRes);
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

    pad = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createPad(
              workspaceId: "${workspace.id}"
              pad: { name: "Pad 1" }
            ) {
              id
              name
              workspace {
                id
                name
              }
            }
          }
        `,
      })
    ).data.createPad;

    const data = await tables();
    await data.docsyncupdates.put({
      id: `/pads/${pad.id}`,
      seq: `${Date.now()}:${nanoid()}`,
      data: notebookEncodedUpdate,
    });
  });

  it('reads', async () => {
    const result = await command([
      {
        name: 'read',
        options: [
          {
            name: 'url',
            value: `${ctx.apiBase}/workspace/${workspace.id}/pads/${pad.id}`,
          },
        ],
      },
    ]);

    expect(result).toMatchInlineSnapshot();
  });
});
