import { Flag } from '@decipad/feature-flags';
import { BrowserContext, Page } from '@playwright/test';
import { Timeouts, genericTestEmail, withTestUser } from '../src';
import { isOnPlayground, navigateToPlayground } from './Playground';
import { clickNewPadButton, navigateToWorkspacePage } from './Workspace';

interface SetupOptions {
  createAndNavigateToNewPad?: boolean;
  featureFlags?: Partial<Record<Flag, boolean>>;
  randomUser?: boolean;
}

export const editorLocator = (): string => {
  return '[data-editorloaded][data-hydrated]';
};

export const editorTitleLocator = (): string => {
  return `[data-testid="notebook-title"]`;
};

export async function waitForEditorToLoad(page: Page) {
  await page.waitForSelector(editorTitleLocator(), {
    timeout: Timeouts.maxSelectorWaitTime,
  });
  await page.locator(editorTitleLocator()).click({
    timeout: Timeouts.maxSelectorWaitTime,
  });

  if (!isOnPlayground(page)) {
    if (await page.isVisible('text=/clear all/i')) {
      await page.click('text=/clear all/i');
      await page.locator(editorTitleLocator()).first().click({
        timeout: Timeouts.maxSelectorWaitTime,
      });
      // since we have changed the title, we need to move the cursor the to the end of the text
      await page.keyboard.press('ArrowRight');
    }
  }
}

export async function waitForNotebookToLoad(page: Page) {
  await page.waitForSelector(editorTitleLocator(), {
    timeout: Timeouts.maxSelectorWaitTime,
  });
}

interface SetupProps {
  page: Page;
  context: BrowserContext;
}

function isOnNotebook(page: Page | URL): boolean {
  const url = page instanceof URL ? page : new URL(page.url());
  return url.pathname.match(/\/n\//) !== null;
}

export async function setUp(
  { page, context }: SetupProps,
  options: SetupOptions = {}
) {
  const {
    createAndNavigateToNewPad = true,
    featureFlags,
    randomUser = false,
  } = options;

  const newUser = randomUser
    ? await withTestUser({ page, context })
    : genericTestEmail();

  await navigateToWorkspacePage(page);
  if (createAndNavigateToNewPad) {
    await Promise.all([page.waitForURL(isOnNotebook), clickNewPadButton(page)]);
    await waitForEditorToLoad(page);
  }
  if (featureFlags) {
    const url = new URL(page.url());
    for (const [flagName, value] of Object.entries(featureFlags)) {
      url.searchParams.set(flagName, value.toString());
    }
    page.goto(url.toString());
    await waitForEditorToLoad(page);
  }
  if (createAndNavigateToNewPad) {
    await page.waitForSelector('[data-slate-editor] h1');
  } else {
    // workspace
    await page.waitForSelector('text=/Workspace/i', {
      timeout: Timeouts.maxSelectorWaitTime,
    });
  }

  return newUser;
}

export async function goToPlayground(page: Page) {
  await navigateToPlayground(page);
  await waitForEditorToLoad(page);
  await page.click('[data-slate-editor] h1');
}

export async function getPadName(page: Page) {
  await page.waitForSelector(editorTitleLocator());
  // eslint-disable-next-line playwright/no-element-handle
  const name = await page.$('[data-slate-editor] h1');
  return (await name?.textContent())?.trim();
}

export async function focusOnBody(page: Page, paragraphNumber = 0) {
  const p = await page.waitForSelector(
    `[data-testid="paragraph-wrapper"] >> nth=${paragraphNumber}`
  );
  await p.click();
}

export async function keyPress(page: Page, k: string) {
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.typing);
  await page.keyboard.press(k);
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.typing);
}

export async function ControlPlus(page: Page, key: string) {
  const isMac = process.platform === 'darwin';
  const modifier = isMac ? 'Meta' : 'Control';
  await page.keyboard.press(`${modifier}+Key${key.toLocaleUpperCase()}`);
}

export async function navigateToNotebook(page: Page, notebookId: string) {
  await page.goto(`/n/pad-title:${notebookId}`);
}
