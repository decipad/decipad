import { BrowserContext, Page, expect, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { TestUser } from '../utils/src';
import { title } from 'process';

test.describe('Make sure auto-complete works', () => {
  test.describe.configure({ mode: 'serial' });

  let page1: Page;
  let context1: BrowserContext;
  let testUser1: TestUser;
  let page2: Page;
  let context2: BrowserContext;
  let testUser2: TestUser;
  test.beforeAll(async ({ browser }) => {
    page1 = await browser.newPage();
    page2 = await browser.newPage();
    context1 = await page1.context();
    context2 = await page2.context();

    testUser1 = await setUp(
      { page: page1, context: context1 },
      {
        createAndNavigateToNewPad: true,
      }
    );

    testUser2 = await setUp({
      page: page2,
      context: context2,
    });
  });

  test.afterAll(async () => {
    await page1.close();
    await page2.close();
  });

  test('Check user cannot access notebook they do not have permission to', async () => {
    await page2.goto(page1.url());

    const element = await page2.getByText(
      "You don't have permissions to access this page"
    );

    await expect(!!element).toBeTruthy();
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

    expect(titleElementPage1.textContent()).toEqual(
      titleElementPage2.textContent()
    );

    expect(
      await titleElementPage2.evaluate((e: HTMLElement) => e.isContentEditable)
    ).toBeFalsy();
  });

  test('Invite another user to notepad as contributor', async () => {});
});
