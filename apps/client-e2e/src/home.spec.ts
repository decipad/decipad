import { setUp, getTagLine } from './page-utils/Home';
import { newRandomUser, authenticate } from './utils';

beforeAll(async () => {
  await setUp();
}, 60 * 1000);

test('should display the tag line', async () => {
  expect(await getTagLine()).toMatchInlineSnapshot(`"MAKE BETTER DECISIONS"`);
});

test('should redirect to workspace if authenticated', async () => {
  const user = await newRandomUser();
  const credentials = await authenticate(user, {
    domain: new URL(page.url()).origin,
    secure: false,
    sameSite: 'Lax',
  });
  await context.addCookies(credentials.cookies);
  await page.goto('/');
  expect(page.url()).toMatch('/workspaces');
});
