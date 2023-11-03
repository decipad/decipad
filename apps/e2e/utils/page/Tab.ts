import { Page } from '@playwright/test';

export const createTab = async (page: Page, name: string | null = null) => {
  await page.getByTestId('add-tab-button').click();

  if (name) {
    await page.keyboard.type(name);
  }
  await page.keyboard.press('Enter');
};

export const createTabs = async (page: Page, names: string[]) => {
  for (const tabName of names) await createTab(page, tabName);
};

export const getTab = (page: Page, selector: string | number) => {
  return typeof selector === 'string'
    ? page.getByRole('tab', { name: selector })
    : page.getByRole('tab').nth(selector);
};

export const renameTab = async (
  page: Page,
  oldTab: string | number,
  newName: string
) => {
  await getTab(page, oldTab).getByTestId('tab-options-button').click();
  await page.getByTestId('tab-options-menu').getByText('Rename Tab').click();
  await page.keyboard.type(newName);
  await page.keyboard.press('Enter');
};

export const getTabName = async (page: Page, index = 0) => {
  return page.getByTestId('tab-name').nth(index).textContent();
};

export const selectTab = async (page: Page, selector: string | number) => {
  await getTab(page, selector).click();
};

export const deleteTab = async (page: Page, selector: string | number) => {
  await getTab(page, selector).getByTestId('tab-options-button').click();
  await page.getByTestId('tab-options-menu').getByText('Delete').click();
};

export const getTabNames = async (page: Page) => {
  const tabsArray: string[] = [];
  for (const tabElement of await page
    .getByRole('tab')
    .getByTestId('tab-name')
    .all())
    tabsArray.push(await tabElement.innerText());

  return tabsArray;
};
