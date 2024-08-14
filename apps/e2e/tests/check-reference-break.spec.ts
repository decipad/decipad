import { expect, test } from './manager/decipad-tests';
import { hoverAndClick, Timeouts } from '../utils/src';
import notebookSource from '../__fixtures__/008-simple-inline-number-notebook.json';

test('Check references break', async ({ testUser }) => {
  const { page, notebook } = testUser;

  await test.step('navigates to notebook and loads it', async () => {
    await testUser.importNotebook(notebookSource);
    await notebook.waitForEditorToLoad();
    await notebook.checkNotebookTitle('Check notebook references');
  });

  await test.step('deletes calculation to break inline results', async () => {
    await hoverAndClick(
      page.locator('article').getByTestId('drag-handle').nth(3)
    );

    await page.getByText('Delete').waitFor();
    await hoverAndClick(page.getByText('Delete'));
  });

  await test.step('checks for errors', async () => {
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.chartsDelay);

    // note: This will stop picking up errors if we change the icon of errors
    const hasCodelineErrors = page.locator(
      'output span >svg title:has-text("Warning")'
    );

    const cEC = await hasCodelineErrors.count();

    // See if it has errors in calculations
    expect.soft(cEC, `calculation errors`).toBeGreaterThan(0);
  });
});
