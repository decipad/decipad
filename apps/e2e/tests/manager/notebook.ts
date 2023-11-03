import { type Locator, type Page } from '@playwright/test';

export class Notebook {
  readonly page: Page;
  readonly newTab: Locator;
  readonly tabOptionsMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTab = page.getByTestId('add-tab-button');
    this.tabOptionsMenu = page.getByTestId('tab-options-menu');
  }

  async createTab(name: string | null = null) {
    await this.newTab.click();

    if (name) {
      await this.page.keyboard.type(name);
    }
    await this.page.keyboard.press('Enter');
  }

  async createTabs(names: string[]) {
    for (const tabName of names) await this.createTab(tabName);
  }

  getTab(selector: string | number) {
    return typeof selector === 'string'
      ? this.page.getByRole('tab', { name: selector })
      : this.page.getByRole('tab').nth(selector);
  }

  async renameTab(oldTab: string | number, newName: string) {
    await this.getTab(oldTab).getByTestId('tab-options-button').click();
    await this.tabOptionsMenu.getByText('Rename Tab').click();
    await this.page.keyboard.type(newName);
    await this.page.keyboard.press('Enter');
  }

  async getTabName(index = 0) {
    return this.page.getByTestId('tab-name').nth(index).textContent();
  }

  async selectTab(selector: string | number) {
    await this.getTab(selector).click();
  }

  async deleteTab(selector: string | number) {
    await this.getTab(selector).getByTestId('tab-options-button').click();
    await this.page.getByTestId('tab-options-menu').getByText('Delete').click();
  }

  async getTabNames() {
    const tabsArray: string[] = [];
    for (const tabElement of await this.page
      .getByRole('tab')
      .getByTestId('tab-name')
      .all())
      tabsArray.push(await tabElement.innerText());

    return tabsArray;
  }
}
