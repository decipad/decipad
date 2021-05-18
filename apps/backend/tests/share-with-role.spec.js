'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, withoutAuth, gql } from './utils/call-graphql';
import { withAuth as callWithAuth } from './utils/call-simple';
import auth from './utils/auth';
import createResourcePermission from '../src/shared/resource-permissions/create';
import arc from '@architect/functions';

test('share with role', () => {
  beforeAll(async () => {
    // create a permission to a resource to share
    await createResourcePermission({
      userId: 'test user id 1',
      givenByUserId: 'test user id 1',
      resourceType: 'testtype',
      resourceId: 'testresourceid1',
      type: 'ADMIN',
    });

    const data = await arc.tables();
    await data.workspaces.put({
      id: 'workspaceid1',
      name: 'Workspace name',
    });
    await data.workspaceroles.put({
      id: 'roleid1',
      workspace_id: 'workspaceid1',
      name: 'read-only role',
    });
  });

  it('forbids non-admin to share with role', async () => {
    const client = withAuth(await auth('test user id 2'));
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            shareWithRole(
              resource: { type: "testtype", id: "testresourceid1" }
              roleId: "roleid1"
              permissionType: READ
              canComment: true
            )
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });
});
