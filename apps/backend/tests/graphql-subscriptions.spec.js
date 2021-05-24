'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';
import createWebsocketLink from './utils/graphql-websocket-link';
import createDeciWebsocket from './utils/websocket';

test('graphql subscriptions', () => {
  let client;

  it('can create client', () => {
    client = createClient();
  });

  // it('can subscribe', async () => {
  //   const client = await createClient();
  //   const result = await new Promise((resolve, reject) => {
  //     let result;

  //     client.subscribe(
  //       {
  //         query: gql`{
  //           query: hello
  //         }`,
  //       },
  //       {
  //         next: (data) => (result = data),
  //         error: reject,
  //         complete: () => resolve(result),
  //       },
  //     );
  //   });

  //   expect(result).toMatch({ hello: 'Hello World!' });
  // });
});

async function createClient({ user } = {}) {
  const { token } = await auth(user);
  const link = createWebsocketLink(createDeciWebsocket({ token }));
  return withAuth({ token, link });
}
