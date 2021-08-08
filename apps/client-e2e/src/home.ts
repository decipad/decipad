import waitForExpect from 'wait-for-expect';
import { getPageText } from './page-utils';
import { setUp } from './page-utils/Home';
import { withNewUser } from './utils/with-new-user';

beforeAll(async () => {
  await setUp();
});

test('Should display welcome message', async () => {
  await waitForExpect(async () => {
    expect(await getPageText()).toMatch(/make better decisions/i);
  });
});

test('should redirect to workspace if authenticated', async () => {
  await withNewUser();
  await Promise.all([
    page.goto('/'),
    page.waitForNavigation({ url: '**/workspaces/*' }),
  ]);
});
