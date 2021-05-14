'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, withoutAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';

test('workspaces', () => {
  let workspace;

  it('cannot create if not authenticated', async () => {
    const client = withoutAuth();
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('can create', async () => {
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

    expect(workspace).toMatchObject({ name: 'Workspace 1' });
  });

  it('other user cannot update', async () => {
    const client = withAuth(await auth('test user id 2'));
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            updateWorkspace(id: "${workspace.id}", workspace: { name: "Workspace 1 renamed" }) {
              id
              name
            }
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('the creator can update', async () => {
    const client = withAuth(await auth());
    workspace = (
      await client.mutate({
        mutation: gql`
        mutation {
          updateWorkspace(id: "${workspace.id}", workspace: { name: "Workspace 1 renamed" }) {
            id
            name
          }
        }
      `,
      })
    ).data.updateWorkspace;

    expect(workspace).toMatchObject({
      name: 'Workspace 1 renamed',
    });
  });
});
