import { BrowserContext, Page, expect, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { TestUser } from '../utils/src';

test.describe('Make sure collaboration works ', () => {
  let page1: Page;
  let context1: BrowserContext;
  let testUser1: TestUser;
  let page2: Page;
  let context2: BrowserContext;
  let testUser2: TestUser;
  test.beforeEach(async ({ browser }) => {
    test.setTimeout(120_000);
    [context1, context2] = await Promise.all([
      browser.newContext(),
      browser.newContext(),
    ]);

    [page1, page2] = await Promise.all([
      context1.newPage(),
      context2.newPage(),
    ]);

    [testUser1, testUser2] = await Promise.all([
      setUp(
        { page: page1, context: context1 },
        {
          createAndNavigateToNewPad: true,
        }
      ),
      setUp({
        page: page2,
        context: context2,
      }),
    ]);
  });

  test.afterEach(async () => {
    await Promise.all([page1.close(), page2.close()]);
  });

  test('Check user cannot access notebook they do not have permission to', async () => {
    await page2.goto(page1.url());

    const element = page2.getByText(
      "You don't have permissions to access this page"
    );

    expect(!!element).toBeTruthy();
  });

  test('Invite another user to notepad with readonly', async () => {
    await page1.getByTestId('publish-button').click();
    await page1.getByPlaceholder('Enter email address').fill(testUser2.email);
    await page1.keyboard.press('Tab');
    await page1.keyboard.press('Enter');
    await page1
      .getByText('Notebook readerCan read and interact only with this notebook')
      .click();
    await page1.getByPlaceholder('Enter email address').focus();
    await page1.getByTestId('send-invitation').click();

    // check test user two has read permissions only
    await page2.goto(page1.url());

    const readOnlyElement = page2.getByText('You are in reading mode');
    expect(!!readOnlyElement).toBeTruthy();

    const titleElementPage1 = page1.getByTestId('editor-title');
    const titleElementPage2 = page2.getByTestId('editor-title');

    const page1Text = await titleElementPage1.textContent();
    const page2Text = await titleElementPage2.textContent();
    expect(page1Text).toEqual(page2Text);

    expect(
      await titleElementPage2.evaluate((e: HTMLElement) => e.isContentEditable)
    ).toBeFalsy();
  });

  test('Invite another user to notepad as contributor', async () => {
    await page1.getByTestId('publish-button').click();
    await page1.getByPlaceholder('Enter email address').fill(testUser2.email);
    await page1.getByPlaceholder('Enter email address').focus();
    await page1.getByTestId('send-invitation').click();

    await page2.goto(page1.url());
    const titleElementPage1 = page1.getByTestId('editor-title');
    const titleElementPage2 = page2.getByTestId('editor-title');

    const page1Text = await titleElementPage1.textContent();
    const page2Text = await titleElementPage2.textContent();
    expect(page1Text).toEqual(page2Text);

    expect(
      await titleElementPage2.evaluate((e: HTMLElement) => e.isContentEditable)
    ).toBeTruthy();

    await titleElementPage2.focus();
    await page2.keyboard.press('ArrowDown');
    await page2.keyboard.insertText('Hello, World! Sent from user 2!');

    const user2Text = page1.getByText('Hello, World!, Sent from user 2!');
    expect(!!user2Text).toBeTruthy();

    page1.getByText('This does not exists!!!!');
  });
});
