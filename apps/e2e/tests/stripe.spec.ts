import { expect, test } from './manager/decipad-tests';

test('Checks notebook embeds @embeds', async ({ testUser }) => {
  const { page, notebook } = testUser;

  await notebook.returnToWorkspace();
  const currentRoute = page.url();

  // click on Upgrade to Pro in the workspace dashboard
  await page.getByTestId('workspace_upgrade_pro').click();
  // click on Upgrade to pro button in the modal
  await page.getByTestId('paywall_upgrade_pro').click();

  await page.setContent(`
    <h1>Mocked Stripe Checkout Page</h1><button id="redirect_button" onClick="window.location.replace('${currentRoute}&fromStripe=true')">Redirect do Decipad</button>
  `);

  // redirect the user back to Deci
  await page.click('#redirect_button');

  // ensure we display a popup
  // TODO: find a way to mock our graphQL queries on client side
  await expect(page.getByTestId('subscription_status_modal')).toBeVisible();
});
