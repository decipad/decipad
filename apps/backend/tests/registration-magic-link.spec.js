'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';
import { withAuth as callSimpleWithAuth } from './utils/call-simple';

test('registration via magic link', () => {
  let inviteLink;

  it('registers', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          createUserViaMagicLink(email: "testuser1@decipad.com")
        }
      `,
    });
  }, 10000);

  it('does not let register twice with the same email', async () => {
    const client = withAuth(await auth());
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            createUserViaMagicLink(email: "testuser1@decipad.com")
          }
        `,
      })
    ).rejects.toThrow('The given email address is already in use');
  }, 10000);
});
