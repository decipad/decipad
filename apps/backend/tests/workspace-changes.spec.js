'use strict';

/* eslint-env jest */

import waitForExpect from 'wait-for-expect';
import test from './utils/test-with-sandbox';
import { timeout } from './utils/timeout';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';
import createWebsocketLink from './utils/graphql-websocket-link';
import createDeciWebsocket from './utils/websocket';

test('workspaces changes', () => {
  let subscription;
  let workspaces = [];

  afterAll(() => {
    if (subscription) {
      subscription.unsubscribe();
    }
  });

  it('can subscribe to workspace changes', async () => {
    const client = await createClient();
    const sub = client.subscribe({
      query: gql`
        subscription {
          workspacesChanged {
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

    subscription = await sub.subscribe({
      error(err) {
        throw err;
      },
      complete() {
        console.error('COMPLETE!');
      },
      next({ data }) {
        const changes = data.workspacesChanged;
        if (changes.added) {
          for (const w of changes.added) {
            workspaces.push(w);
          }
        }

        if (changes.updated) {
          for (const w of changes.updated) {
            const index = workspaces.findIndex((w2) => w2.id === w.id);
            expect(index).toBeGreaterThan(-1);
            workspaces[index] = Object.assign(workspaces[index], w);
          }
        }

        if (changes.removed) {
          for (const id of changes.removed) {
            const index = workspaces.findIndex((w) => id === w.id);
            expect(index).toBeGreaterThan(-1);
            workspaces.splice(index, 1);
          }
        }
      },
    });
  });

  it('waits a bit for the subscription to happen', async () => {
    await timeout(5000);
  }, 10000);

  it('notifies you when you add a workspace', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          createWorkspace(workspace: { name: "Workspace 1" }) {
            id
            name
          }
        }
      `,
    });

    await waitForExpect(() => {
      expect(workspaces).toHaveLength(1);
      expect(workspaces[0]).toMatchObject({
        name: 'Workspace 1',
      });
    });
  }, 10000);

  it('notifies you when you remove a workspace', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          removeWorkspace(id: "${workspaces[0].id}")
        }
      `,
    });

    await waitForExpect(() => {
      expect(workspaces).toHaveLength(0);
    });
  }, 10000);

  it('notifies you when you add a workspace again', async () => {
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
      expect(workspaces).toHaveLength(1);
      expect(workspaces[0]).toMatchObject({
        name: 'Workspace 2',
      });
    });
  }, 10000);

  it('notifies you when you update a workspace', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          updateWorkspace(id: "${workspaces[0].id}", workspace: { name: "Workspace 2 renamed" }) {
            id
            name
          }
        }
      `,
    });

    await waitForExpect(() => {
      expect(workspaces).toHaveLength(1);
      expect(workspaces[0]).toMatchObject({
        name: 'Workspace 2 renamed',
      });
    });
  }, 10000);
});

async function createClient(userId) {
  const { token } = await auth(userId);
  const link = createWebsocketLink(createDeciWebsocket({ token }), 15000);
  return withAuth({ token, link });
}
