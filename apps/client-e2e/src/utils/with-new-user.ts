import { BrowserContext } from 'playwright';
import { URL } from 'url';
import { newRandomUser, credentials } from '.';
import { baseUrl } from '../../testConfig';

export async function withNewUser(ctx?: BrowserContext) {
  const userCreationResult = await newRandomUser();
  const { cookies } = await credentials(userCreationResult.user, {
    domain: new URL(baseUrl).host,
    secure: true,
    sameSite: 'Lax',
  });
  const ctx2 = ctx || context;
  ctx2.clearCookies();
  await ctx2.addCookies(cookies);

  return userCreationResult;
}
