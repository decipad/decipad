/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';

test('duplicate pads', () => {
  let workspace: Workspace;
  let pad: Pad;

  beforeAll(async () => {
    const client = withAuth(await auth());
    workspace = (
      await client.mutate({
        mutation: gql`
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
        mutation: gql`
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
  });

  it('can duplicate a pad', async () => {
    const client = withAuth(await auth());

    const {
      data: { duplicatePad },
    } = await client.mutate({
      mutation: gql`
        mutation {
          duplicatePad(id: "${pad.id}") {
            id
            name
            workspace {
              id
              name
            }
          }
        }
      `,
    });

    expect(duplicatePad.id).not.toEqual(pad.id);
    expect(duplicatePad).toMatchObject({
      name: 'Copy of Pad 1',
      workspace: pad.workspace,
    });
  });

  it('refuses to duplicate a pad if you do not have access to it', async () => {
    const unauthorizedClient = withAuth(await auth('test user id 2'));
    await expect(
      unauthorizedClient.mutate({
        mutation: gql`
          mutation {
            duplicatePad(id: "${pad.id}") {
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
    ).rejects.toThrow('Forbidden');
  });
});
