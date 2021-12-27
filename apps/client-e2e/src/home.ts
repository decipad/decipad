import waitForExpect from 'wait-for-expect';
import { setUp } from './page-utils/Home';
import { withNewUser } from './utils/with-new-user';

beforeAll(async () => {
  await setUp();
});

test('Should display welcome message', async () => {
  await waitForExpect(async () =>
    expect(await page.isVisible('text=/make/i')).toBe(true)
  );
});

test('should allow the user to type their email for login', async () => {
  await page.type('input', 'johndoe123@gmail.com');
  const inputValue = await page.inputValue('input');
  expect(inputValue).toBe('johndoe123@gmail.com');
});

test('should show confirmation email on login attempt', async () => {
  await page.fill('[placeholder="Your Email"]', 'johndoe123@gmail.com');
  await page.waitForSelector('text=/continue/i');
  await page.click('text=/continue/i');

  await expect(
    page.waitForNavigation({
      url: '/api/auth/verify-request?provider=email&type=email',
    })
  ).resolves.not.toThrow();

  expect(await page.isVisible('text=/check your email/i')).toBe(true);
});

test('should redirect to workspace if authenticated', async () => {
  await withNewUser();
  await page.goto('/');
  await waitForExpect(async () =>
    expect(await page.isVisible('text=/all notebooks/i')).toBe(true)
  );
});
