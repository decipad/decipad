import { getPadList } from './page-utils/Workspace';
import { newRandomUser, credentials } from './utils';

describe('Default workspace', () => {
  let user;

  beforeEach(async () => {
    await page.goto('/');
    user = await newRandomUser();
    const { cookies } = await credentials(user, {
      domain: new URL(page.url()).host,
      secure: true,
      sameSite: 'Lax',
    });
    context.clearCookies();
    await context.addCookies(cookies);
    await page.goto('/');
    await page.waitForNavigation({ url: '**/workspaces/**' });
    await page.waitForSelector('[class$="NotebookListHeader"]');
  });

  test('should display one initial notebook', async () => {
    const pads = await getPadList();
    expect(pads).toHaveLength(1);
    expect(pads[0].name).toMatchInlineSnapshot(`"My first pad"`);
  });
});
