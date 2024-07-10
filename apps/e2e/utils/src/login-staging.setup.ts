/* eslint-disable playwright/no-conditional-in-test */
import type { Page } from '../../tests/manager/decipad-tests';
import { expect, test } from '../../tests/manager/decipad-tests';
import { STORAGE_STATE_STAGING } from '../../playwright.config';
import axios from 'axios';
import { Workspace } from '../../tests/manager/workspace';

export async function deleteAllWorkspaceNotebooks(
  page: Page,
  workspace: Workspace
) {
  await expect(async () => {
    // archives notebooks until the workspace is empty
    if ((await page.getByText('No documents to list').count()) !== 1) {
      await workspace.archivePad(0);
    }
    await expect(page.getByText('No documents to list')).toBeVisible({
      timeout: 100,
    });
  }).toPass();
  await workspace.openArchive();

  // deleted notebooks from archive until the archive is empty
  await expect(async () => {
    if ((await page.getByText('No documents to list').count()) !== 1) {
      await workspace.deleteNotepad(0);
    }
    await expect(page.getByText('No documents to list')).toBeVisible({
      timeout: 100,
    });
  }).toPass();
}

test('save storage state for reuse', async ({ browser }) => {
  // Randomly generating the tag...
  const TAG = 'regression-testing'; // Date.now().toString(36).substr(2, 12);
  const email = `q71nx.${TAG}@inbox.testmail.app`;

  // get staging user agent string
  const userAgent = process.env.USER_AGENT_KEY;

  const deployName = process.env.DEPLOY_NAME;
  const stagingURL = !Number.isNaN(Number(deployName))
    ? `https://${deployName}.decipadstaging.com`
    : 'https://dev.decipad.com';

  // Create a new browser context with the custom user agent
  const context = await browser.newContext({
    userAgent,
  });

  // Use the custom context to create a new page
  const page = await context.newPage();

  await page.goto(stagingURL);
  await page.getByPlaceholder('Enter your email').fill(email);
  await page.getByTestId('login-button').click();

  await expect(
    page.getByText(
      `Open the link sent to ${email}. No email? Check spam folder.`
    )
  ).toBeVisible();

  const ENDPOINT = `https://api.testmail.app/api/json?apikey=${process.env.TESTMAIL_APIKEY}&namespace=${process.env.TESTMAIL_NAMESPACE}`;
  const startTimestamp = Date.now();

  const response = await axios.get(
    `${ENDPOINT}&tag=${TAG}&timestamp_from=${startTimestamp}&livequery=true`
  );
  const inbox = response.data;

  expect(
    inbox.emails.length,
    "the email wasn't sent to the test email or retrieved"
  ).toBeGreaterThan(0);

  const htmlString = inbox.emails[0].html;

  expect(htmlString.trim(), 'The email was empty').not.toBe('');

  const regex = /<a\s+class="h2b-button"\s+[^>]*\s+href="([^"]+)"/;
  const match = htmlString.match(regex);

  expect(match && match.length > 1, 'Button with link not found').toBeTruthy();

  const link = match[1];
  await page.goto(link);
  const workspace = new Workspace(page);
  // if there are notebooks there from previous fails remove eveything
  await deleteAllWorkspaceNotebooks(page, workspace);
  await expect(page.getByText('No documents to list')).toBeVisible();
  await page.context().storageState({ path: STORAGE_STATE_STAGING });
  await page.close();
});
