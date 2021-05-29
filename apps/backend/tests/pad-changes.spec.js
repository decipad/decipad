'use strict';

/* eslint-env jest */

import waitForExpect from 'wait-for-expect';
import test from './utils/test-with-sandbox';
import { timeout } from './utils/timeout';
import { withAuth, gql } from './utils/call-graphql';
import { withAuth as callSimpleWithAuth } from './utils/call-simple';
import auth from './utils/auth';
import createWebsocketLink from './utils/graphql-websocket-link';
import createDeciWebsocket from './utils/websocket';

test('pad changes', () => {
  let workspace;
  const subscriptions = [];
  let pads = [];
  let inviteepads = [];
  let role;
  let invites;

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

    expect(workspace).toMatchObject({ name: 'Workspace 1' });
  });

  afterAll(() => {
    for (const sub of subscriptions) {
      sub.unsubscribe();
    }
  });

  it('can subscribe to pad changes', async () => {
    await subscribe('test user id 1', workspace.id, pads, subscriptions);
  }, 10000);

  it('notifies you when you add a pad', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          createPad(
            workspaceId: "${workspace.id}"
            pad: { name: "Pad 1" }
          ) {
            id
            name
          }
        }
      `,
    });

    await waitForExpect(() => {
      expect(pads).toHaveLength(1);
      expect(pads[0]).toMatchObject({
        name: 'Pad 1',
      });
    }, 10000);
  }, 15000);

  it.skip('notifies you when you remove a workspace', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          removeWorkspace(id: "${pads[0].id}")
        }
      `,
    });

    await waitForExpect(() => {
      expect(pads).toHaveLength(0);
    }, 15000);
  }, 20000);

  it.skip('notifies you when you add a workspace again', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          createWorkspace(workspace: { name: "Workspace 2" }) {
            id
            name
          }
        }
      `,
    });

    await waitForExpect(() => {
      expect(pads).toHaveLength(1);
      expect(pads[0]).toMatchObject({
        name: 'Workspace 2',
      });
    });
  }, 10000);

  it.skip('notifies you when you update a workspace', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          updateWorkspace(id: "${pads[0].id}", workspace: { name: "Workspace 2 renamed" }) {
            id
            name
          }
        }
      `,
    });

    await waitForExpect(() => {
      expect(pads).toHaveLength(1);
      expect(pads[0]).toMatchObject({
        name: 'Workspace 2 renamed',
      });
    });
  }, 10000);

  it.skip('allows admin to create role in workspace', async () => {
    const client = withAuth(await auth());
    role = (
      await client.mutate({
        mutation: gql`
          mutation {
            createRole(role: { name: "Role 1" workspaceId: "${pads[0].id}" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createRole;
    expect(role.id).toBeDefined();
  });

  it.skip('allows admin to invite to role', async () => {
    const client = withAuth(await auth());
    invites = (
      await client.mutate({
        mutation: gql`
          mutation {
            inviteUserToRole(
              roleId: "${role.id}"
              userId: "test user id 2"
              permission: READ
            ) { id }
          }
        `,
      })
    ).data.inviteUserToRole;

    expect(invites).toHaveLength(2);
  });

  it.skip('can subscribe to workspace changes', async () => {
    await subscribe('test user id 2', inviteepads, subscriptions);
  }, 10000);

  it.skip('allows receiving user to accept invitation for role', async () => {
    const invitesForUrl = invites.map((i) => i.id).join(',');
    const inviteAcceptLink = `http://localhost:3333/api/invites/${invitesForUrl}/accept`;
    const call = callSimpleWithAuth(await auth('test user id 2'));
    await call(inviteAcceptLink);

    await waitForExpect(() => {
      expect(inviteepads).toHaveLength(1);
      expect(inviteepads[0]).toMatchObject({
        name: 'Workspace 2 renamed',
      });
    }, 10000);
  }, 15000);

  it.skip('notifies other user when you update a workspace', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          updateWorkspace(id: "${pads[0].id}", workspace: { name: "Workspace 2 renamed again" }) {
            id
            name
          }
        }
      `,
    });

    await waitForExpect(() => {
      expect(inviteepads).toHaveLength(1);
      expect(inviteepads[0]).toMatchObject({
        name: 'Workspace 2 renamed again',
      });
    });
  }, 10000);

  it.skip('notifies other user when access is revoked', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          removeUserFromRole(roleId: "${role.id}", userId: "test user id 2")
        }
      `,
    });

    await waitForExpect(() => {
      expect(inviteepads).toHaveLength(0);
    });

    // admin user still has workspace
    expect(pads).toHaveLength(1);
  });
});

async function createClient(userId) {
  const { token } = await auth(userId);
  const link = createWebsocketLink(createDeciWebsocket({ token }), 15000);
  return withAuth({ token, link });
}

async function subscribe(userId, workspaceId, pads, subscriptions) {
  const client = await createClient(userId);
  const sub = client.subscribe({
    query: gql`
      subscription {
        padsChanged(workspaceId: "${workspaceId}") {
          added {
            id
            name
          }
          updated {
            id
            name
          }
          removed
        }
      }
    `,
  });

  subscriptions.push(
    await sub.subscribe({
      error(err) {
        throw err;
      },
      complete() {
        console.error('COMPLETE!');
      },
      next({ data }) {
        const changes = data.padsChanged;
        if (changes.added) {
          for (const w of changes.added) {
            pads.push(w);
          }
        }

        if (changes.updated) {
          for (const p of changes.updated) {
            const index = pads.findIndex((p2) => p2.id === p.id);
            expect(index).toBeGreaterThan(-1);
            pads[index] = Object.assign(pads[index], p);
          }
        }

        if (changes.removed) {
          for (const id of changes.removed) {
            const index = pads.findIndex((p) => id === p.id);
            expect(index).toBeGreaterThan(-1);
            pads.splice(index, 1);
          }
        }
      },
    })
  );

  await timeout(4000);
}
