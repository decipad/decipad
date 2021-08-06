import { newRandomUser, credentials } from './utils';
import waitForExpect from 'wait-for-expect';
import { getPageText } from './page-utils';
import { setUp } from './page-utils/Home';

beforeAll(async () => {
  await setUp();
});

test('Should display welcome message', async () => {
  await waitForExpect(async () => {
    expect(await getPageText()).toMatch(/make better decisions/i);
  });
});

test('should redirect to workspace if authenticated', async () => {
  const user = await newRandomUser();
  const { cookies } = await credentials(user, {
    domain: new URL(page.url()).host,
    secure: true,
    sameSite: 'Lax',
  });
  await context.addCookies(cookies);
  await page.goto('/');
  await page.waitForNavigation({ url: '**/workspaces/**' });
  expect(page.url()).toMatch(/\/workspaces\/.+/);
});
