import { BrowserContext, Page, expect, test } from '@playwright/test';
import arc from '@architect/functions';
import waitForExpect from 'wait-for-expect';
import { focusOnBody, setUp } from '../utils/page/Editor';
import { app, auth } from '../../../libs/config/src/index';
import { createCalculationBlockBelow } from '../utils/page/Block';
import { generateAuthLink } from '../../../libs/services/src/invites/create';
// import { createVerifier } from '../../../libs/services/src/authentication/verifier';

test.describe('Sharing pad with email', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;
  let incognito: BrowserContext;
  let publishedNotebookPage: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = page.context();
    incognito = await browser.newContext();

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

  test('invites an unregistered user to a notebook', async () => {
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

    await page.waitForLoadState('networkidle');

    // eslint-disable-next-line playwright/valid-expect
    // await waitForExpect(async () => {
    //   const avatarsCountAfterInvitation = await page
    //     .getByTestId('avatar-img')
    //     .count();

    //   expect(avatarsCountAfterInvitation).toBe(4);
    // });
  });

  test('an registered user can collaborate after registration', async () => {
    publishedNotebookPage = (await incognito.newPage()) as Page;
    // TODO: we need an invitation link, can we get it from the backend/queue?

    const data = await arc.tables();
    const verificationRequests = (
      await data.verificationrequests.query({
        IndexName: 'byIdentifier',
        KeyConditionExpression: 'identifier = :email',
        ExpressionAttributeValues: {
          ':email': 'invited-lama@ranch.org',
        },
      })
    ).Items;

    // TODO: fix this:
    expect(verificationRequests).toHaveLength(1);

    console.log('verificationRequests', verificationRequests);

    const [verificationRequest] = verificationRequests;
    console.log(verificationRequest);
    expect(verificationRequest).toBeDefined();
    const { origin } = new URL(page.url());
    const authLink = `${origin}/api/auth/callback/email?callbackUrl=%2Fn%2Fwelcome&token=${encodeURIComponent(
      verificationRequest.openTokenForTestsOnly ?? ''
    )}&email=${encodeURIComponent(verificationRequest.identifier)}`;

    console.log('authLink', authLink);

    publishedNotebookPage.goto(authLink);

    publishedNotebookPage.getByTestId('notebook-title').waitFor();

    // Expected:
    // http://localhost:3000/api/auth/callback/email?callbackUrl=http%3A%2F%2Flocalhost%3A3000%2Fn%2FhP3beCbiqmwO1AMOB1wRA&token=bf1534b025af0e3e1570245c40ce6be247689ed9d216c639a9baa23c73f1ae13&email=invited-lama%40ranch.org

    // http://localhost:3000/api/auth/callback/email?callbackUrl=%2Fn%2Fwelcome&token=5a848fe6da276a58f301e520aaea595c1c0485e32818e698d3e03504fe2f12f6&email=ry%40n1n.co
    // http://localhost:3000/api/auth/callback/email?callbackUrl=http%3A%2F%2Flocalhost%3A3000%2Fn%2FnWIAFNh2Ledw_9deStkiI&token=ef8b167253792986d837378edafa853abf41010b0c70a3c4ad34e592063454ee&email=asdasd%40gmail.com%20

    await createCalculationBlockBelow(publishedNotebookPage, 'Test = 68');
    expect(publishedNotebookPage.getByTestId('code-line').count()).toBe(1);
  });
});
