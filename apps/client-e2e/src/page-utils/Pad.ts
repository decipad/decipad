import { withNewUser } from '../utils';
import { navigateToWorkspacePage, clickNewPadButton } from './Workspace';

export async function setUp() {
  await withNewUser();
  await navigateToWorkspacePage();
  await clickNewPadButton();
  await page.waitForNavigation({ url: '/workspaces/*/pads/*' });
  await waitForEditorToLoad();
}

export async function waitForEditorToLoad() {
  await page.waitForSelector('h1[data-slate-node="element"]');
}

export async function getPadName() {
  const name = await page.$('h1[data-slate-node="element"]');
  expect(name).toBeDefined();
  return (await name!.textContent())!.trim();
}
