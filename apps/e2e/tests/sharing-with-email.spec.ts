import { BrowserContext, Page, expect, test } from '@playwright/test';
import { focusOnBody, setUp } from '../utils/page/Editor';
import { app, auth as authConfig } from '../../../libs/config/src/index';
import { createVerifier } from '../../../libs/services/src/authentication/verifier';
import {
  generateAuthLink,
  ITestNotifyInviteArguments,
} from '../../../libs/services/src/invites/create';

test.describe('Sharing pad with email', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = page.context();

    await setUp(
      { page, context },
      {
        createAndNavigateToNewPad: false,
      }
    );
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('invites an unregistered user', async () => {
    await page
      .getByTestId('notebook-list-item')
      .getByText('Welcome to Decipad')
      .click();

    await page.getByTestId('notebook-title').fill('');

    await focusOnBody(page);

    // Is hidden by default
    await expect(page.locator('.notebook-invitation-popup')).toHaveCount(0);

    // Is shown when clicking on the plus avatar
    await page.getByRole('button').getByText('Share').click();
    await expect(page.locator('.notebook-invitation-popup')).toHaveCount(1);
    await expect(page.locator('.notebook-invitation-popup')).toBeVisible();

    await page
      .locator('.notebook-invitation-popup input')
      .fill('invited-lama@ranch.org');
    await page.getByTestId('send-invitation').click();

    const avatarsCountAfterInvitation = await page
      .getByTestId('avatar-img')
      .count();

    expect(avatarsCountAfterInvitation).toBe(4);

    // TODO: do we need to show avatars for unregistered users?
    // TODO: how do we communicate that user is added? (toast?)
  });

  test('an registered user can collaborate after registration', async () => {
    // TODO: we need an invitation link, can we get it from the backend/queue?

    // page.goto(
    //   await generateAuthLink({
    //     isRegistered: false,
    //     email: 'invited-lama@ranch.org',
    //     resourceLink: page.url(),
    //   })
    // );

    const { jwt: jwtConfig, inviteExpirationSeconds } = authConfig();
    const verifier = createVerifier({
      secret: jwtConfig.secret,
      baseUrl: app().urlBase,
    });

    const { loginLink } = await verifier.createStandaloneVerificationToken({
      email: 'invited-lama@ranch.org',
      resourceLink: page.url(),
      expirationSeconds: inviteExpirationSeconds,
    });

    await page.goto(loginLink);
  });
});
