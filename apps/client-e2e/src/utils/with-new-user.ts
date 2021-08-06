import { newRandomUser, credentials } from './';

export async function withNewUser() {
  await page.goto('/');
  const user = await newRandomUser();
  const { cookies } = await credentials(user, {
    domain: new URL(page.url()).host,
    secure: true,
    sameSite: 'Lax',
  });
  context.clearCookies();
  await context.addCookies(cookies);

  return user;
}
