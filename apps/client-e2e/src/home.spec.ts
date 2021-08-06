import { setUp, getTagLine } from './page-utils/Home';
import { newRandomUser, credentials } from './utils';

beforeAll(async () => {
  await setUp();
}, 60 * 1000);

test('Should display welcome message', async () => {
  expect(await getTagLine()).toMatchInlineSnapshot(`"MAKE BETTER DECISIONS"`);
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
