'use strict';

/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth, withoutAuth, gql } from './utils/call-graphql';
import { withAuth as callWithAuth } from './utils/call-simple';
import auth from './utils/auth';
import { timeout } from './utils/timeout';
import createResourcePermission from '../src/shared/resource-permissions/create';

test('share with email', () => {
  beforeAll(async () => {
    // create a permission to a resource to share
    await createResourcePermission({
      userId: 'test user id 1',
      givenByUserId: 'test user id 1',
      resourceType: 'testtype',
      resourceId: 'testresourceid1',
      type: 'ADMIN',
    });
  });

  it('forbids non-admin to share with email', async () => {
    const client = withAuth(await auth('test user id 2'));
    await expect(
      client.mutate({
        mutation: gql`
          mutation {
            inviteToShareWithEmail(
              resource: { type: "testtype", id: "testresourceid1" }
              email: "email@decipad.com"
              permissionType: READ
              canComment: true
            )
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('admin can share with existing email', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          inviteToShareWithEmail(
            resource: { type: "testtype", id: "testresourceid1" }
            email: "test2@decipad.com"
            permissionType: READ
            canComment: true
          )
        }
      `,
    });
  });

  it('target user has access to resource', async () => {
    const client = withAuth(await auth('test user id 2'));
    const resourcesPage = (
      await client.query({
        query: gql`
          query {
            resourcesSharedWithMe(
              page: { maxItems: 10 }
              resourceType: "testtype"
            ) {
              items {
                ... on SharedResource {
                  type
                  id
                  permission
                  canComment
                }
              }
              count
              hasNextPage
              cursor
            }
          }
        `,
      })
    ).data.resourcesSharedWithMe;

    expect(resourcesPage).toMatchObject({
      items: [
        {
          type: 'testtype',
          id: 'testresourceid1',
          permission: 'READ',
          canComment: true,
        },
      ],
      count: 1,
      hasNextPage: false,
      cursor: null,
    });
  });

  it('admin can share with non-existing email', async () => {
    const client = withAuth(await auth());
    await client.mutate({
      mutation: gql`
        mutation {
          inviteToShareWithEmail(
            resource: { type: "testtype", id: "testresourceid1" }
            email: "test3@decipad.com"
            permissionType: READ
            canComment: true
          )
        }
      `,
    });
  });

  it('admin can list pending invitation', async () => {
    const client = withAuth(await auth());
    const sharedWith = (
      await client.query({
        query: gql`
          query {
            resourceSharedWith(
              resource: { type: "testtype", id: "testresourceid1" }
            ) {
              pendingInvitations {
                email
              }
            }
          }
        `,
      })
    ).data.resourceSharedWith;

    expect(sharedWith).toMatchObject({
      pendingInvitations: [
        {
          email: 'test3@decipad.com',
        },
      ],
    });
  });
});
