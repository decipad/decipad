'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';

test('teams', () => {
  let client;

  it('can create a team', async () => {
    client = withAuth(await auth());
    const createTeam = gql`
      mutation {
        createTeam(team: { name: "Test Team 1" }) {
          id
        }
      }
    `;
    await client.mutate({
      mutation: createTeam,
    });
  }, 10000);

  it.todo('the team lists');

  it.todo('The creator is listed on the team users');

  it.todo('can add another user to the team');

  it.todo('the team lists on the other user team list');

  it.todo('can remove the other user from the team');

  it.todo('the team does not appear on the other user team list');
});
