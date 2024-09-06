import { BrowserContext, Page } from '@playwright/test';
import { withTestUser } from './with-test-user';
import { genericTestEmail } from './users';
import { e2eFlags } from './feature-flags';

export const loginLocalhost = async (
  context: BrowserContext,
  page: Page,
  stateStorageName: string
) => {
  // testUser
  await withTestUser({
    page,
    context,
    email: genericTestEmail(),
  });

  const flags = JSON.stringify(e2eFlags);

  await page.evaluate(
    (f) => localStorage.setItem('deciFeatureFlags', f),
    flags
  );

  await page.context().storageState({ path: stateStorageName });

  await page.close();
  await context.close();
};
