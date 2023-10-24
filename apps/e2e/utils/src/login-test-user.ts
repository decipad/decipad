import test from '@playwright/test';
import { app, auth } from '@decipad/backend-config';
import { withTestUser } from '.';
import { genericTestEmail } from './users';

test('login test user', async ({ page, context }) => {
  context.clearCookies();
  const loginUrl = `${app().urlBase}/api/auth/${
    auth().testUserSecret
  }?email=${encodeURIComponent(genericTestEmail())}`;
  await withTestUser({
    page,
    context,
    email: genericTestEmail(),
  });
  await page.goto(loginUrl);
  await page.waitForURL(/\/w\//);
  await page
    .context()
    .storageState({ path: './login-test-user-StorageState.json' });
});
