import { Page } from 'playwright';
import { Pad, User, WorkspaceRecord } from '@decipad/backendtypes';
import { pads } from '@decipad/services';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import retry from 'p-retry';
import { timeout, withNewUser } from '../utils';
import { navigateToPlayground } from './Playground';
import { clickNewPadButton, navigateToWorkspacePage } from './Workspace';

interface SetupOptions {
  createAndNavigateToNewPad?: boolean;
}

export async function waitForEditorToLoad(
  browserPage = page as unknown as Page
) {
  await browserPage.waitForSelector('[contenteditable] h1');
  try {
    await browserPage.waitForSelector('[contenteditable] h1', {
      timeout: 20_000,
    });
  } catch {
    browserPage.reload();
    await browserPage.waitForSelector('[contenteditable] h1', {
      timeout: 20_000,
    });
  }
}

export async function setUp(options: SetupOptions = {}) {
  const { createAndNavigateToNewPad = true } = options;
  const newUser = await withNewUser();
  await retry(
    async () => {
      await navigateToWorkspacePage();
      if (createAndNavigateToNewPad) {
        await Promise.all([
          clickNewPadButton(),
          page.waitForNavigation({ url: '/n/*' }),
        ]);
        await waitForEditorToLoad();
      }
    },
    { retries: 3 }
  );

  return newUser;
}

export async function goToPlayground() {
  await navigateToPlayground();
  await waitForEditorToLoad();
}

export async function getPadName() {
  const $name = await page.$('[contenteditable] h1');
  expect($name).not.toBeNull();
  return (await $name!.textContent())!.trim();
}

export async function focusOnBody() {
  const firstP = await page.waitForSelector('[contenteditable] p >> nth=0');
  await firstP.click();
}

export async function waitForSaveFlush() {
  // TODO: this is bad. Should wait for local storage to flush instead.
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(5_010);
  await page.waitForLoadState('networkidle');
}

export async function keyPress(k: string) {
  await page.keyboard.press(k);
  await timeout(200);
}

export async function createTable() {
  await keyPress('ArrowDown');
  await keyPress('Enter'); // And make a new line
  await page.keyboard.type('/table');
  await keyPress('Tab');
  await keyPress('Enter');
}

export async function writeInTable(text: string, columns = 1) {
  //
  // you need two tabs to get to the next value
  // when you have one column
  // spread is just to get a range from 0 to columns + 1
  //
  const tabs = [...Array(columns + 1).keys()].map(() => {
    return keyPress('Tab');
  });
  await Promise.all(tabs);
  await page.keyboard.type(text);
}

export async function navigateToNotebook(notebookId: string) {
  await page.goto(`/n/pad-title:${notebookId}`);
}

export async function navigateToNotebookWithClassicUrl(
  notebookId: string,
  searchParams = ''
) {
  await page.goto(
    `/workspaces/ignoredWorkspaceId/pads/pad-title:${notebookId}${searchParams}`
  );
}

export async function createPadFromUpdates(
  updates: string[],
  user: User,
  workspace: WorkspaceRecord
): Promise<Pad> {
  const newPad = await pads.create(workspace.id, { name: 'test pad' }, user);
  const data = await tables();
  await Promise.all(
    updates.map((update) =>
      data.docsyncupdates.put({
        id: `/pads/${newPad.id}`,
        seq: `${Date.now()}:${nanoid()}`,
        data: update,
      })
    )
  );

  return newPad;
}
