'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';
import createWebsocketLink from './utils/graphql-websocket-link';
import createDeciWebsocket from './utils/websocket';

test('graphql subscriptions', () => {
  let client;

  afterAll(() => {
    if (client) {
      console.log('tests closing client');
      client.close();
    }
  });

  it('can create client', () => {
    client = createClient();
  });

  it.skip('can subscribe', async () => {
    client = await createClient();
    const result = await new Promise((resolve, reject) => {
      client.subscribe(
        {
          query: gql`
            subscription {
              hello
            }
          `,
        },
        {
          next: (data) => {
            console.log('NEXT:', data);
            resolve(data);
          },
          error: reject,
        }
      );
    });

    expect(result).toMatch({ hello: 'Hello World!' });
  }, 15000);
});

async function createClient({ user } = {}) {
  const { token } = await auth(user);
  const link = createWebsocketLink(createDeciWebsocket({ token }));
  return withAuth({ token, link });
}
