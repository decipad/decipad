import { setUp } from './page-utils/Home';
import { withNewUser } from './utils/with-new-user';

beforeAll(async () => {
  await setUp();
});

test('Should display welcome message', async () => {
  await page.$('text=/make better decisions/i');
});

test('should redirect to workspace if authenticated', async () => {
  await withNewUser();
  await Promise.all([
    page.goto('/'),
    page.waitForNavigation({ url: '**/workspaces/*' }),
  ]);
});
