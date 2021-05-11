'use strict';

/* eslint-env jest */

import arc from '@architect/functions';
import { parse as parseCookie } from 'simple-cookie';
import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import { timeout } from './utils/timeout';
import auth from './utils/auth';

test('registration via magic link', () => {
  let user;
  let userKeyValidation;
  let token;

  it('registers', async () => {
    const client = withAuth(await auth());
    user = (
      await client.mutate({
        mutation: gql`
          mutation {
            createUserViaMagicLink(email: "testuser1@decipad.com") {
              id
            }
          }
        `,
      })
    ).data.createUserViaMagicLink;

    expect(user).toBeDefined();
  }, 10000);

  it('waits a bit', async () => await timeout(2000));

  it('a user key validation request was created', async () => {
    const data = await arc.tables();
    const userKeys = (
      await data.userkeys.query({
        IndexName: 'byUserId',
        KeyConditionExpression: 'user_id = :user_id',
        ExpressionAttributeValues: {
          ':user_id': user.id,
        },
      })
    ).Items;

    expect(userKeys).toHaveLength(1);
    const userKey = userKeys[0];

    const userKeyValidations = (
      await data.userkeyvalidations.query({
        IndexName: 'byUserKeyId',
        KeyConditionExpression: 'userkey_id = :userkey_id',
        ExpressionAttributeValues: {
          ':userkey_id': userKey.id,
        },
      })
    ).Items;

    expect(userKeyValidations).toHaveLength(1);
    userKeyValidation = userKeyValidations[0];
  });

  it('can visit that link and get authenticated', async () => {
    const link = `http://localhost:3333/api/userkeyvalidations/${userKeyValidation.id}/validate?redirect=false`;
    const resp = await fetch(link);
    const cookie = resp.headers.get('set-cookie');
    console.log(cookie);
    expect(cookie).toMatch('next-auth.session-token=');
    token = parseCookie(cookie).value;
  });

  it.todo('lets users update their profile data');

  it('does not let register twice with the same email', async () => {
    const client = withAuth(await auth());
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            createUserViaMagicLink(email: "testuser1@decipad.com") {
              id
            }
          }
        `,
      })
    ).rejects.toThrow('The given email address is already in use');
  }, 10000);
});
