import { Page } from '@playwright/test';

export const createTab = async (page: Page, name: string | null = null) => {
  await page.getByTestId('tab-add').click();

  if (name) {
    await page.keyboard.type(name);
    await page.keyboard.press('Enter');
  }
};

export const getTabName = async (page: Page, index: number) => {
  return page
    .locator(`[data-testid="tab-${index}"] div >> nth=0`)
    .textContent();
};

export const selectTab = async (page: Page, index: number) => {
  await page.getByTestId(`tab-${index}`).click();
};
