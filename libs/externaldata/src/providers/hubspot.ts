import { app, thirdParty } from '@decipad/backend-config';
import { HubspotProvider } from './types';

export const hubspot = (): HubspotProvider => {
  const config = thirdParty();
  return {
    id: 'hubspot',
    type: 'hubspot',
    authorizationUrl: 'https://app-eu1.hubspot.com/oauth/authorize',
    accessTokenUrl: 'https://api.notion.com/v1/oauth/token',
    clientId: config.notion.clientId,
    clientSecret: config.notion.clientSecret,
    scope: config.hubspot.authScope,
    authorizationParams: {
      response_type: 'code',
    },
    headers: {},
    // ?client_id=89c46f60-869e-4452-b7f7-6e7b45c793f1&redirect_uri=http://localhost&scope=crm.schemas.companies.write%20crm.schemas.quotes.read%20crm.schemas.contacts.write%20crm.objects.line_items.read%20crm.objects.carts.write%20crm.schemas.deals.read%20crm.objects.line_items.write%20crm.objects.carts.read%20crm.schemas.deals.write%20crm.schemas.line_items.read%20crm.pipelines.orders.write%20crm.dealsplits.read_write%20crm.pipelines.orders.read%20crm.objects.subscriptions.read%20crm.schemas.orders.write%20crm.import%20crm.schemas.subscriptions.read%20crm.schemas.orders.read%20crm.schemas.commercepayments.read%20crm.objects.orders.write%20oauth%20crm.objects.owners.read%20crm.objects.commercepayments.read%20crm.objects.orders.read%20crm.objects.invoices.read%20crm.schemas.invoices.read%20crm.objects.leads.read%20crm.objects.leads.write%20crm.export%20crm.objects.users.read%20crm.objects.partner-clients.read%20crm.objects.contacts.write%20crm.objects.users.write%20crm.objects.partner-clients.write%20crm.objects.marketing_events.read%20crm.objects.marketing_events.write%20crm.schemas.custom.read%20crm.objects.custom.read%20crm.objects.feedback_submissions.read%20crm.objects.custom.write%20crm.objects.companies.write%20crm.lists.write%20crm.objects.goals.read%20crm.objects.companies.read%20crm.lists.read%20crm.objects.deals.read%20crm.schemas.contacts.read%20crm.objects.deals.write%20crm.objects.quotes.write%20crm.schemas.carts.write%20crm.objects.contacts.read%20crm.schemas.companies.read%20crm.objects.quotes.read%20crm.schemas.carts.read
    async getAccessToken(code) {
      const a = app();

      const base64Credentials = Buffer.from(
        `${config.hubspot.clientId}:${config.hubspot.clientSecret}`
      ).toString('base64');

      const res = await fetch(this.accessTokenUrl, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${base64Credentials}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          redirect_uri: `${a.urlBase}${a.apiPathBase}/externaldatasources/callback`,
          code,
        }),
      });

      console.log('res: ', res);

      //const validatedRes = res.json();

      return {
        accessToken: '', //validatedRes.access_token,
        tokenType: 'Bearer',
        resourceId: '', // validatedRes.workspace_id,
        resourceName: '', //validatedRes.workspace_name,

        refreshToken: undefined,
        scope: undefined,
      };
    },
  };
};
