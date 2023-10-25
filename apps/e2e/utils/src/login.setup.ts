import { chromium } from '@playwright/test';
import { withTestUser } from '.';
import { genericTestEmail } from './users';
import { STORAGE_STATE } from '../../playwright.config';

async function GlobalSetup() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  await withTestUser({
    page,
    context,
    email: genericTestEmail(),
  });

  await page.context().storageState({ path: STORAGE_STATE });
}

export default GlobalSetup;
