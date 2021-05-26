'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';
import createWebsocketLink from './utils/graphql-websocket-link';
import createDeciWebsocket from './utils/websocket';

test('workspaces changes', () => {
  let subscription;
  let workspaces = [];

  afterAll(() => {
    if (subscription) {
      subscription.cancel();
    }
  });

  it('can subscribe to workspace changes', async () => {
    const client = await createClient();
    const subscription = client.subscribe({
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

    subscription.subscribe({
      error(err) {
        throw err;
      },
      next({ data }) {
        const changes = data.workspaceChanges;
        for (const w of changes.created) {
          workspaces.push(w);
        }
        for (const w of changes.updated) {
          const index = workspaces.findIndex((w2) => w2.id === w.id);
          expect(index).toBeGreaterThan(-1);
          workspaces[index] = Object.assign(workspaces[index], w);
        }
        for (const id of changes.removed) {
          const index = workspaces.findIndex((id2) => id === id2);
          expect(index).toBeGreaterThan(-1);
          workspaces.splice(index, 1);
        }
      },
    });
  });
});

async function createClient(userId) {
  const { token } = await auth(userId);
  const link = createWebsocketLink(createDeciWebsocket({ token }));
  return withAuth({ token, link });
}
