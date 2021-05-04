'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';

test('teams', () => {
  let newTeam;

  it('team list starts empty', async () => {
    const client = withAuth(await auth());
    expect(
      (
        await client.query({
          query: gql`
            query {
              teams {
                id
                name
              }
            }
          `,
        })
      ).data.teams
    ).toHaveLength(0);
  });

  it('can create a team', async () => {
    const client = withAuth(await auth());
    newTeam = (
      await client.mutate({
        mutation: gql`
          mutation {
            createTeam(team: { name: "Test Team 1" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createTeam;

    expect(newTeam.name).toBe('Test Team 1');
    expect(newTeam.id).toBeDefined();
  }, 10000);

  it('the team lists', async () => {
    const client = withAuth(await auth());
    expect(
      (
        await client.query({
          query: gql`
            query {
              teams {
                id
                name
              }
            }
          `,
        })
      ).data.teams
    ).toMatchObject([newTeam]);
  });

  it('The creator is listed on the team users', async () => {
    const client = withAuth(await auth());
    expect(
      (
        await client.query({
          query: gql`
            query {
              teams {
                id
                name
                users {
                  id
                  name
                }
              }
            }
          `,
        })
      ).data.teams[0].users
    ).toMatchObject([
      {
        id: 'test user id 1',
        name: 'Test User',
      },
    ]);
  });

  it('can add another user to the team', async () => {
    const client = withAuth(await auth());
    newTeam = (
      await client.mutate({
        mutation: gql`
          mutation {
            inviteUserToTeam(teamId: "${newTeam.id}", userId: "test user id 2", permission: READ)
          }
        `,
      })
    ).data.createTeam;
  });

  it.todo('the team lists on the other user team list');

  it.todo('can remove the other user from the team');

  it.todo('the team does not appear on the other user team list');
});
