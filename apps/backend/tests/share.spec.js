'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, withoutAuth, gql } from './utils/call-graphql';
import { withAuth as callWithAuth } from './utils/call-simple';
import auth from './utils/auth';
import createResourcePermission from '../src/shared/resource-permissions/create';

test('share', () => {
  beforeAll(async () => {
    // create a resource to share
    await createResourcePermission({
      userId: 'test user id 1',
      givenByUserId: 'test user id 1',
      resourceType: 'testtype',
      resourceId: 'testresourceid1',
      type: 'ADMIN',
    });
  });

  it('forbids non-admin to share with user', async () => {
    const client = withoutAuth();
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            shareWithUser(
              resource: { type: "testtype", id: "testresourceid1" }
              userId: "test user id 2"
              permissionTypes: [READ, COMMENT]
            )
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });
});
