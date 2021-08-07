import { withNewUser } from '../utils';
import { navigateToWorkspacePage, clickNewPadButton } from './Workspace';
import { getTagName } from './Page';

interface PadElement {
  type: string;
  text: string;
}
type PadContent = PadElement[];

export async function setUp() {
  await withNewUser();
  await navigateToWorkspacePage();
  await Promise.all([
    clickNewPadButton(),
    page.waitForNavigation({ url: '/workspaces/*/pads/*' }),
  ]);
  await waitForEditorToLoad();
}

export async function waitForEditorToLoad() {
  await page.waitForSelector('h1[data-slate-node="element"]');
}

export async function getPadName() {
  const $name = await page.$('h1[data-slate-node="element"]');
  expect($name).toBeDefined();
  return (await $name!.textContent())!.trim();
}

export async function getPadContent() {
  const $padValue = await page.$('[data-slate-node="value"]');
  expect($padValue).toBeDefined();
  const $elements = await $padValue!.$$('[data-slate-node="element"]');
  const padContent: PadContent = [];
  for (const $element of $elements) {
    padContent.push({
      type: (await getTagName($element)).toLowerCase(),
      text: (await $element.innerText()).trim(),
    });
  }
  return padContent;
}

export async function focusOnBody() {
  const $firstP = await page.$('p[data-slate-node="element"]');
  expect($firstP).toBeDefined();
  await $firstP!.click();
}
