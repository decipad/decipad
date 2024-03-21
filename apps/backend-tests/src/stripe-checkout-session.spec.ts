import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import Stripe from 'stripe';
import { Workspace } from '@decipad/backendtypes';
import { ensureGraphqlResponseIsErrorFree } from './utils/ensureGraphqlResponseIsErrorFree';
// eslint-disable-next-line import/no-relative-packages
import { defaultEnv } from '../../../libs/backend-config/src/default';
// eslint-disable-next-line import/no-relative-packages
import { GetWorkspacesWithNotebooksDocument } from '../../../libs/graphql-client/src/generated';
import { limits, thirdParty } from '@decipad/backend-config';

const stripeApiVersion = thirdParty().stripe.apiVersion;
test('workspaces', (ctx) => {
  const stripe = new Stripe(defaultEnv('STRIPE_API_KEY'), {
    apiVersion: stripeApiVersion,
  });
  const { test: it } = ctx;
  let workspace: Workspace;
  const user = { email: 'test@example.com', name: 'Test User' };
  const priceId = 'price_123';
  const mockCustomer = { id: 'cust_123' };
  const mockCheckoutSession = { client_secret: 'secret_123' };

  beforeAll(async () => {
    const auth = await ctx.auth();
    const client = ctx.graphql.withAuth(auth);

    workspace = (
      await ensureGraphqlResponseIsErrorFree(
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
      )
    ).data.createWorkspace;

    expect(workspace).toMatchObject({ name: 'Workspace 1' });
  });

  it('can create a Stripe checkout session and create a new customer', async () => {
    jest.spyOn(stripe.customers, 'list').mockResolvedValue({
      data: [],
    } as unknown as Stripe.ApiListPromise<Stripe.Customer>);

    jest.spyOn(stripe.checkout.sessions, 'create').mockResolvedValue({
      object: {
        "id": "cs_test_b1F92EGOsnMgvDeSsOFoqmZDIjL7do1nirOgtyFx9ec2deCIkOuRsa6hRG",
        "object": "checkout.session",
        "after_expiration": null,
        "allow_promotion_codes": true,
        "amount_subtotal": 4900,
        "amount_total": 4900,
        "automatic_tax": {
          "enabled": false,
          "liability": null,
          "status": null
        },
        "billing_address_collection": null,
        "cancel_url": null,
        "client_reference_id": "Xzc0e6RnT8wzr9qd2H5Io",
        "client_secret": null,
        "consent": null,
        "consent_collection": null,
        "created": 1709750225,
        "currency": "usd",
        "currency_conversion": null,
        "custom_fields": [],
        "custom_text": {
          "after_submit": null,
          "shipping_address": null,
          "submit": null,
          "terms_of_service_acceptance": null
        },
        "customer": "cus_P1ADsMhOZTubQ1",
        "customer_creation": null,
        "customer_details": {
          "address": {
            "city": null,
            "country": "PT",
            "line1": null,
            "line2": null,
            "postal_code": null,
            "state": null
          },
          "email": "marta@decipad.com",
          "name": "Marta Fernandes",
          "phone": null,
          "tax_exempt": "none",
          "tax_ids": []
        },
        "customer_email": null,
        "expires_at": 1709836625,
        "invoice": "in_1OrPL9B0kCiHMJmLuK1a1Y6v",
        "invoice_creation": null,
        "livemode": false,
        "locale": null,
        "metadata": {
          "credits": "500",
          "description": "Put your models to use with publishing controls, replenishing credits and real-time collaboration.",
          "documentGuests": "false",
          "key": "personal",
          "paymentLink": "https://buy.stripe.com/test_14k16U4N54xcaxqfZ5",
          "publishingControls": "true",
          "queries": "500",
          "seats": "3",
          "storage": "50",
          "title": "Personal",
          "type": "plan"
        },
        "mode": "subscription",
        "payment_intent": null,
        "payment_link": null,
        "payment_method_collection": "always",
        "payment_method_configuration_details": {
          "id": "pmc_1NI6ldB0kCiHMJmLs8LIhAeB",
          "parent": null
        },
        "payment_method_options": {
          "card": {
            "request_three_d_secure": "automatic"
          }
        },
        "payment_method_types": [
          "card",
          "link"
        ],
        "payment_status": "paid",
        "phone_number_collection": {
          "enabled": false
        },
        "recovered_from": null,
        "redirect_on_completion": "never",
        "setup_intent": null,
        "shipping_address_collection": null,
        "shipping_cost": null,
        "shipping_details": null,
        "shipping_options": [],
        "status": "complete",
        "submit_type": null,
        "subscription": "sub_1OrPL9B0kCiHMJmL4c5ZMwma",
        "success_url": null,
        "total_details": {
          "amount_discount": 0,
          "amount_shipping": 0,
          "amount_tax": 0
        },
        "ui_mode": "embedded",
        "url": null
      }
    } as unknown as Stripe.Checkout.Session);
    const client = ctx.graphql.withAuth(await ctx.auth());

    const checkoutSession = (
      await ensureGraphqlResponseIsErrorFree(
        client.query({
          query: ctx.gql`
        query {
          getStripeCheckoutSessionInfo(${priceId}, ${workspace.id})
        }
        `,
        })
      )
    ).data.getWorkspaceById;

    expect.
  });
});
