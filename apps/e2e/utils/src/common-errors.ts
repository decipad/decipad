import { expect, Page, test } from '@playwright/test';
import { getPadName, navigateToNotebook } from '../page/Editor';

export const navigateToNotebookPageStep = (
  page: Page,
  notebookId: string,
  notebookTitle?: string
) =>
  test.step(`Navigates to ${notebookId} (${notebookTitle}) notebook and loads it`, async () => {
    await navigateToNotebook(page, notebookId);
    expect(await getPadName(page)).toContain('[Template]');
  });

export const checkForErrorsStep = (
  page: Page,
  notebookId: string,
  notebookTitle?: string
) =>
  test.step(`Check errors on ${notebookId} (${notebookTitle})`, async () => {
    await expect(async () => {
      // See if it has errors in calculations
      await expect(
        page.getByTestId('code-line-warning'),
        `calculation errors visible`
      ).toBeHidden();

      // See if it has error blocks
      await expect(
        page.getByTestId('error-block'),
        `broken blocks visible`
      ).toBeHidden();

      // See if it has results that didn't load or magic errors, the code base uses loading-results & loading-animation
      await expect(
        page.getByTestId('loading-results'),
        `loading blocks visible`
      ).toBeHidden();

      // check if inline numbers or integrations get stuck loading, the code base uses loading-results & loading-animation
      await expect(
        page.getByTestId('loading-animation'),
        `loading blocks visible`
      ).toBeHidden();
    }).toPass({
      // Probe, wait 1s, probe, wait 2s, probe, wait 10s, probe, wait 10s, probe
      // ... Defaults to [100, 250, 500, 1000].
      intervals: [4_000],
      timeout: 20_000,
    });
  });
