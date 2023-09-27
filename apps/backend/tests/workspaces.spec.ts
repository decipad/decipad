/* eslint-env jest */

// existing tests very granular
/* eslint-disable jest/expect-expect */

import { Workspace, Role, RoleInvitation } from '@decipad/backendtypes';
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { stripeWebhookHandler } from '@decipad/lambdas';

test('workspaces', (ctx) => {
  const { test: it } = ctx;
  let workspace: Workspace;
  let role: Role;
  let invitations: RoleInvitation[];

  const mockedStripeEvent = {
    type: 'checkout.session.completed',
    client_reference_id: '123',
    subscription: '456',
    customer_details: 'user@mail.com',
    payment_link: 'www.foo.bar',
    payment_status: 'paid',
  };

  jest.mock('stripe', () => {
    // const stripe = jest.requireActual('stripe');
    // jest.spyOn(stripe.webhooks, 'constructEvent').mockImplementation(() => {
    //   return mockedStripeEvent;
    // });
    // return stripe;
    return function () {
      return {
        webhooks: {
          constructEvent: () => mockedStripeEvent,
        },
      };
    };
  });

  it('cannot create if not authenticated', async () => {
    const client = ctx.graphql.withoutAuth();
    await expect(
      client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('can create', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());
    workspace = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createWorkspace;

    expect(workspace).toMatchObject({ name: 'Workspace 1' });
  });

  it('creator can get workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());
    const workspace2 = (
      await client.query({
        query: ctx.gql`
          query {
            getWorkspaceById(id: "${workspace.id}") {
              id
              name
              access {
                roles {
                  permission
                  role {
                    id
                    users {
                      id
                      name
                    }
                  }
                }
                users {
                  permission
                  user {
                    id
                    name
                    image
                  }
                }
              }
            }
          }
        `,
      })
    ).data.getWorkspaceById;

    expect(workspace2).toMatchObject({
      access: {
        roles: [
          {
            permission: 'ADMIN',
            role: {
              users: [
                {
                  name: 'Test User',
                },
              ],
            },
          },
        ],
        users: [],
      },
      name: 'Workspace 1',
    });
  });

  it('other user cannot get', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));
    await expect(
      client.query({
        query: ctx.gql`
        query {
          getWorkspaceById(id: "${workspace.id}") {
            id
            name
          }
        }
      `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('other user cannot update', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));
    await expect(
      client.mutate({
        mutation: ctx.gql`
          mutation {
            updateWorkspace(id: "${workspace.id}", workspace: { name: "Workspace 1 renamed" }) {
              id
              name
            }
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('the creator can update', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());
    workspace = (
      await client.mutate({
        mutation: ctx.gql`
        mutation {
          updateWorkspace(id: "${workspace.id}", workspace: { name: "Workspace 1 renamed" }) {
            id
            name
          }
        }
      `,
      })
    ).data.updateWorkspace;

    expect(workspace).toMatchObject({
      name: 'Workspace 1 renamed',
    });
  });

  it('can create roles in the workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    role = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createRole(role: {
              name: "read-only role"
              workspaceId: "${workspace.id}"
            }) {
                id
                name
                workspace {
                  id
                  name
                }
                users {
                  id
                  name
                }
              }
          }
      `,
      })
    ).data.createRole;

    expect(role).toMatchObject({
      name: 'read-only role',
      workspace: {
        id: workspace.id,
        name: 'Workspace 1 renamed',
      },
      users: [],
    });
  });

  it('non-admin user cannot invite other user to a role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    await expect(
      client.mutate({
        mutation: ctx.gql`
          mutation {
            inviteUserToRole(
              userId: "test user id 2"
              roleId: "${role.id}"
              permission: READ) {
                id
              }
          }
        `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('admin user can invite other user to a role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    invitations = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            inviteUserToRole(userId: "test user id 2" roleId: "${role.id}" permission: READ) {
              id
              expires_at
            }
          }
        `,
      })
    ).data.inviteUserToRole;
  });

  it('non-target user cannot accept invitation', async () => {
    const call = ctx.http.withAuth((await ctx.auth()).token);
    const invitationIds = invitations.map((i) => i.id).join(',');
    const link = `/api/invites/${invitationIds}/accept`;

    await expect(call(link)).rejects.toThrow('Forbidden');
  });

  it('target user can accept invitation', async () => {
    const call = ctx.http.withAuth((await ctx.auth('test user id 2')).token);
    const invitationIds = invitations.map((i) => i.id).join(',');
    const link = `/api/invites/${invitationIds}/accept`;

    await call(link);
  });

  it('admin user has user in role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    const { workspaces } = (
      await client.query({
        query: ctx.gql`
          query {
            workspaces {
              id
              name
              roles {
                id
                name
                users {
                  id
                }
              }
            }
          }
        `,
      })
    ).data;

    expect(workspaces).toMatchObject([
      {
        id: workspace.id,
        name: workspace.name,
        roles: [
          {
            id: role.id,
            name: role.name,
            users: [
              {
                id: 'test user id 2',
              },
            ],
          },
          {
            name: 'Administrator',
            users: [
              {
                id: 'test user id 1',
              },
            ],
          },
        ],
      },
    ]);
  });

  it('invited user has self in role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const { workspaces } = (
      await client.query({
        query: ctx.gql`
          query {
            workspaces {
              id
              name
              roles {
                id
                name
                users {
                  id
                }
              }
            }
          }
        `,
      })
    ).data;

    expect(workspaces).toMatchObject([
      {
        id: workspace.id,
        name: workspace.name,
        roles: [
          {
            id: role.id,
            name: role.name,
            users: [
              {
                id: 'test user id 2',
              },
            ],
          },
        ],
      },
    ]);
  });

  it('invitee can get workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const workspace2 = (
      await client.query({
        query: ctx.gql`
          query {
            getWorkspaceById(id: "${workspace.id}") {
              id
              name
            }
          }
        `,
      })
    ).data.getWorkspaceById;

    expect(workspace2).toMatchObject({
      id: workspace.id,
      name: 'Workspace 1 renamed',
    });
  });

  it('admin can remove user from role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await client.mutate({
      mutation: ctx.gql`
        mutation {
          removeUserFromRole(userId: "test user id 2" roleId: "${role.id}")
        }
      `,
    });
  });

  it('user no longer has access to workspace after removed by admin', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const { workspaces } = (
      await client.query({
        query: ctx.gql`
          query {
            workspaces {
              id
              name
            }
          }
        `,
      })
    ).data;

    expect(workspaces).toMatchObject([]);
  });

  it('admin user can invite other user to a role again', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    invitations = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            inviteUserToRole(userId: "test user id 2" roleId: "${role.id}" permission: READ) {
              id
              expires_at
            }
          }
        `,
      })
    ).data.inviteUserToRole;
  });

  it('target user can accept the invitation again', async () => {
    const call = ctx.http.withAuth((await ctx.auth('test user id 2')).token);
    const invitationIds = invitations.map((i) => i.id).join(',');
    const link = `/api/invites/${invitationIds}/accept`;

    await call(link);
  });

  it('admin cannot remove role containing users', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await expect(
      client.mutate({
        mutation: ctx.gql`
          mutation {
            removeRole(roleId: "${role.id}")
          }
        `,
      })
    ).rejects.toThrow('Cannot remove role that has users in');
  });

  it('user can remove self from role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    await client.mutate({
      mutation: ctx.gql`
        mutation {
          removeSelfFromRole(roleId: "${role.id}")
        }
      `,
    });
  });

  it('user no longer has access to workspace after removing themselves', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const { workspaces } = (
      await client.query({
        query: ctx.gql`
          query {
            workspaces {
              id
              name
            }
          }
        `,
      })
    ).data;

    expect(workspaces).toMatchObject([]);
  });

  it('admin user can share the workspace with another users email', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await client.mutate({
      mutation: ctx.gql`
          mutation {
            shareWorkspaceWithEmail(
              id: "${workspace.id}"
              email: "test2@decipad.com"
              permissionType: READ
              canComment: true) {
              id
            }
          }
        `,
    });
  });

  it('invitee can get workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const workspace2 = (
      await client.query({
        query: ctx.gql`
          query {
            getWorkspaceById(id: "${workspace.id}") {
              id
              name
            }
          }
        `,
      })
    ).data.getWorkspaceById;

    expect(workspace2).toMatchObject({
      id: workspace.id,
      name: 'Workspace 1 renamed',
    });
  });

  it('admin user can again share the workspace with the same user email and same permission', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await client.mutate({
      mutation: ctx.gql`
          mutation {
            shareWorkspaceWithEmail(
              id: "${workspace.id}"
              email: "test2@decipad.com"
              permissionType: READ
              canComment: true) {
              id
            }
          }
        `,
    });
  });

  it('invitee can still get workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const workspace2 = (
      await client.query({
        query: ctx.gql`
          query {
            getWorkspaceById(id: "${workspace.id}") {
              id
              name
              myPermissionType
            }
          }
        `,
      })
    ).data.getWorkspaceById;

    expect(workspace2).toMatchObject({
      id: workspace.id,
      name: 'Workspace 1 renamed',
      myPermissionType: 'READ',
    });
  });

  it('admin user can again share the workspace with the same user email but write permission', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await client.mutate({
      mutation: ctx.gql`
          mutation {
            shareWorkspaceWithEmail(
              id: "${workspace.id}"
              email: "test2@decipad.com"
              permissionType: WRITE
              canComment: true) {
              id
            }
          }
        `,
    });
  });

  it('invitee can now write to that workspace', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth('test user id 2'));

    const workspace2 = (
      await client.query({
        query: ctx.gql`
          query {
            getWorkspaceById(id: "${workspace.id}") {
              id
              name
              myPermissionType
            }
          }
        `,
      })
    ).data.getWorkspaceById;

    expect(workspace2).toMatchObject({
      id: workspace.id,
      name: 'Workspace 1 renamed',
      myPermissionType: 'WRITE',
    });
  });

  it('admin can remove role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    await client.mutate({
      mutation: ctx.gql`
        mutation {
          removeRole(roleId: "${role.id}")
        }
      `,
    });
  });

  it('sole admin cannot remove themselves from sole admin role', async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    const { workspaces } = (
      await client.query({
        query: ctx.gql`
          query {
            workspaces {
              id
              name
              roles {
                id
                name
              }
            }
          }
        `,
      })
    ).data;

    expect(workspaces).toHaveLength(1);
    const soleWorkspace = workspaces[0];
    const { roles } = soleWorkspace;
    expect(roles).toHaveLength(1);
    const soleRole = roles[0];
    expect(soleRole.name).toBe('Administrator');

    await expect(
      client.mutate({
        mutation: ctx.gql`
          mutation {
            removeSelfFromRole(roleId: "${soleRole.id}")
          }
        `,
      })
    ).rejects.toThrow('Cannot remove sole admin');
  });

  it('can subscribe a paid plan', async () => {
    const stripeEvent = {
      id: 'evt_1NuywjB0kCiHMJmLmpKXGHIf',
      object: 'event',
      api_version: '2023-08-16',
      created: Date.now(),
      data: {
        object: {
          id: 'cs_test_b16DPFkgC1iLYm0I9XjxaDPu74Fg3aucWz7394ZJUxbPHQftGUmwjse7Kv',
          object: 'checkout.session',
          after_expiration: null,
          allow_promotion_codes: true,
          amount_subtotal: 1000,
          amount_total: 1000,
          automatic_tax: {
            enabled: true,
            status: 'complete',
          },
          billing_address_collection: 'auto',
          cancel_url: 'https://stripe.com',
          client_reference_id: '123',
          consent: {
            promotions: null,
            terms_of_service: 'accepted',
          },
          consent_collection: {
            promotions: 'none',
            terms_of_service: 'required',
          },
          created: 1695825731,
          currency: 'usd',
          currency_conversion: null,
          custom_fields: [],
          custom_text: {
            shipping_address: null,
            submit: null,
            terms_of_service_acceptance: null,
          },
          customer: '456',
          customer_creation: 'if_required',
          customer_details: {
            address: {
              city: null,
              country: 'GB',
              line1: null,
              line2: null,
              postal_code: '123',
              state: null,
            },
            email: 'test@n1n.co',
            name: 'test user',
            phone: null,
            tax_exempt: 'none',
            tax_ids: [],
          },
          customer_email: null,
          expires_at: 1695912131,
          invoice: '789',
          invoice_creation: null,
          livemode: false,
          locale: 'auto',
          metadata: {},
          mode: 'subscription',
          payment_intent: null,
          payment_link: 'foo.bar',
          payment_method_collection: 'always',
          payment_method_configuration_details: {
            id: 'pmc_1NI6ldB0kCiHMJmLs8LIhAeB',
            parent: null,
          },
          payment_method_options: null,
          payment_method_types: ['card', 'link', 'cashapp'],
          payment_status: 'paid',
          phone_number_collection: {
            enabled: false,
          },
          recovered_from: null,
          setup_intent: null,
          shipping_address_collection: null,
          shipping_cost: null,
          shipping_details: null,
          shipping_options: [],
          status: 'complete',
          submit_type: 'auto',
          subscription: 'sub_123',
          success_url: 'https://stripe.com',
          total_details: {
            amount_discount: 0,
            amount_shipping: 0,
            amount_tax: 0,
          },
          url: null,
        },
      },
      livemode: false,
      pending_webhooks: 3,
      request: {
        id: null,
        idempotency_key: null,
      },
      type: 'checkout.session.completed',
    };

    const mockedEvent: APIGatewayProxyEventV2 = {
      headers: {
        'stripe-signature': 'signature',
      },
      body: JSON.stringify(mockedStripeEvent),
      version: '1',
      rawPath: '',
      rawQueryString: '',
      routeKey: '',
      requestContext: {
        accountId: '',
        apiId: '',
        http: {
          method: 'GET',
          path: '',
          protocol: '',
          sourceIp: '',
          userAgent: '',
        },
        domainName: '',
        domainPrefix: '',
        requestId: '',
        routeKey: '',
        stage: '',
        time: '',
        timeEpoch: Date.now(),
      },
      isBase64Encoded: true,
    };
    const context: Context = {
      ...ctx,
      functionName: '',
      functionVersion: '',
      callbackWaitsForEmptyEventLoop: false,
      memoryLimitInMB: '',
      awsRequestId: '',
      logGroupName: '',
      logStreamName: '',
      invokedFunctionArn: '',
      getRemainingTimeInMillis: () => 2000,
      done: jest.fn(),
      succeed: jest.fn(),
      fail: jest.fn(),
    };

    const client = ctx.graphql.withAuth(await ctx.auth());

    await stripeWebhookHandler(mockedEvent, context, jest.fn());

    const { workspaces } = (
      await client.query({
        query: ctx.gql`
        fragment WorkspaceNotebook on Pad {
          id
          name
          icon
          status
          createdAt
          archived
          isPublic
          section {
            id
            name
          }
          myPermissionType
        }

        fragment WorkspaceSection on Section {
          id
          name
          color
          pads {
            ...WorkspaceNotebook
          }
          createdAt
        }

        fragment WorkspaceMembers on Workspace {
          access {
            users {
              permission
              user {
                id
                name
                email
                image
                emailValidatedAt
              }
            }
            roles {
              permission
              role {
                id
                users {
                  id
                  name
                  email
                  image
                  emailValidatedAt
                }
              }
            }
          }
        }

        fragment WorkspaceSubscriptionWithData on WorkspaceSubscription {
          paymentStatus
        }

        fragment WorkspaceExecutedQueryData on WorkspaceExecutedQuery {
          queryCount
          quotaLimit
        }

        fragment DashboardWorkspace on Workspace {
          id
          name
          isPremium
          pads(page: { maxItems: 10000 }) {
            items {
              ...WorkspaceNotebook
            }
          }
          workspaceSubscription {
            ...WorkspaceSubscriptionWithData
          }
          workspaceExecutedQuery {
            ...WorkspaceExecutedQueryData
          }
          membersCount
          sections {
            ...WorkspaceSection
          }
          ...WorkspaceMembers
        }

          query GetWorkspaces {
            workspaces {
              ...DashboardWorkspace
            }

            padsSharedWithMe(page: { maxItems: 10000 }) {
              items {
                ...WorkspaceNotebook
              }
            }
          }
        `,
      })
    ).data;

    const { workspaceSubscription, isPremium } = workspaces[0];

    expect(workspaceSubscription.paymentStatus).toBe('paid');
    expect(isPremium).toBeTruthy();
  });
});
