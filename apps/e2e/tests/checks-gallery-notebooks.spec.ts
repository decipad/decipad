import { BrowserContext, expect, Page, test } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';
import { setUp } from '../utils/page/Editor';
import {
  checkForErrorsStep,
  createWorkspace,
  importNotebook,
  navigateToNotebookPageStep,
  Timeouts,
} from '../utils/src';

const matcher = process.env.SELECT_NOTEBOOK || '';

test.describe('Check on gallery of templates', () => {
  test.describe.configure({ mode: 'serial' });

  let workspaceId: string;
  let page: Page;
  let context: BrowserContext;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();

    await setUp(
      { page, context },
      {
        createAndNavigateToNewPad: false,
      }
    );
    workspaceId = await createWorkspace(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('checks all the gallery files', async () => {
    const files = await fs.readdir(
      path.join(__dirname, '..', '__fixtures__', 'gallery')
    );
    const jsonFiles = files
      .filter((file) => file.endsWith('.json'))
      .filter((file) => file.includes(matcher));
    const totalFiles = jsonFiles.length;
    expect(totalFiles).toBeGreaterThan(0);

    test.setTimeout(Timeouts.galleryRunTimeoutPerNotebook * totalFiles);

    for (const file of jsonFiles) {
      const filePath = path.join(
        __dirname,
        '..',
        '__fixtures__',
        'gallery',
        file
      );
      const fileContent = await fs.readFile(filePath, 'utf8');
      const notebookId = await importNotebook(
        workspaceId,
        Buffer.from(fileContent, 'utf-8').toString('base64'),
        page
      );
      await navigateToNotebookPageStep(page, notebookId, file);
      await checkForErrorsStep(page, notebookId, file);
    }
  });
});
