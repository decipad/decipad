import { expect, test } from '../manager/decipad-tests';
import { STORAGE_STATE_PRODUCTION } from '../../playwright.config';

/*
  To run tests on production we are using this account: simao+testproductionregression@n1n.co
  To automate the login we use a storage state file with the cookie

  To reset the storage state file:
  1. go to app.decipad.com
  2. ask to login simao+testproductionregression@n1n.co
  3. go to the email and copy the login link
  4. run the following test: 'save storage state for reuse'
  5. commit the new storage state file

  Preacutions: 
  - Avoid uploading big files to not bloat our buckers
  - keep all tests on the same account so its easy to delete these accounts if we need to reset the space
  - make sure you delete eveything after each test
  */
// eslint-disable-next-line playwright/no-skipped-test
test.skip('save storage state for reuse', async ({ page }) => {
  await page.goto('<your email link>');
  await expect(page.getByText('No documents to list')).toBeVisible();
  await page.context().storageState({ path: STORAGE_STATE_PRODUCTION });
});
