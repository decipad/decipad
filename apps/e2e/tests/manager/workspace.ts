import {
  type Locator,
  type Page,
  expect,
  type ElementHandle,
} from '@playwright/test';

interface Pad {
  anchor: ElementHandle;
  name: string;
  href: string | null;
}

type PadList = Pad[];

export class Workspace {
  readonly page: Page;
  readonly workspaceSelector: Locator;
  readonly createWorkspaceButton: Locator;
  readonly workspaceHeroName: Locator;
  baseWorkspaceID: string;
  readonly notebookLabel: Locator;
  readonly modalCloseButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.workspaceSelector = this.page.getByTestId('workspace-selector-button');
    this.createWorkspaceButton = this.page.getByTestId(
      'create-workspace-button'
    );
    this.workspaceHeroName = this.page.getByTestId('workspace-hero-title');
    this.baseWorkspaceID = '';
    this.notebookLabel = page.getByTestId('notebook-section-tag');
    this.modalCloseButton = page.getByTestId('closable-modal');
  }

  /**
   * Create new workspace.
   *
   * **Usage**
   *
   * ```js
   *  newWorkspaceURL = workspace.newWorkspace('New Workspace Name');
   * ```
   */
  async newWorkspace(name: string) {
    await this.workspaceSelector.click();
    await this.createWorkspaceButton.click();
    await this.page.getByPlaceholder('Team workspace').click();
    await this.page.getByPlaceholder('Team workspace').fill(name);
    await this.page.getByRole('button', { name: 'Create Workspace' }).click();
    await expect(this.workspaceHeroName).toHaveText(`Welcome to${name}`);
    return this.page.url();
  }

  /**
   * Update default Workspace ID
   *
   * **Usage**
   *
   * ```js
   *  newWorkspaceURL = workspace.newWorkspace('New Workspace Name');
   * ```
   */
  async updateDefaultWorkspaceID(ID: string) {
    this.baseWorkspaceID = ID;
  }

  /**
   * Check for notebook label
   *
   * **Usage**
   *
   * ```js
   *  await workspace.checkLabel('Drag and Drop Test');
   * ```
   */
  async checkLabel(label: string) {
    await expect(
      await this.notebookLabel.filter({
        hasText: label,
      })
    ).toBeVisible();
  }

  /**
   * Create a new section in the workspace
   *
   * @param {string} name - Name of the section
   * @param {number} [options.colourIndex=-1] - Colour index of the section
   * @param {boolean} [options.create=true] - Whether to create the section or not. If not created modal will still be open after execution.
   *
   * **Usage**
   * ```js
   * await workspace.newSection('Section Name');
   *
   * // with colour
   * await workspace.newSection('Section Name', { colourIndex: 2 });
   *
   * // without creating
   * await workspace.newSection('Section Name', { create: false });
   * ```
   */
  async newSection(
    name: string,
    options: { colourIndex?: number; create?: boolean } = {
      colourIndex: -1,
      create: true,
    }
  ) {
    await this.page.getByTestId('new-section-button').click();
    await this.page.getByPlaceholder('My section').fill(name);
    if (options.colourIndex && options.colourIndex > 1) {
      await this.page
        .getByTestId('color-section-button')
        .nth(options.colourIndex)
        .click();
    }
    if (options.create === false) return;
    await this.page.getByRole('button', { name: 'Create Section' }).click();
    await expect(this.page.getByText(name)).toBeVisible();
  }

  /**
   * Search for a notebook in workspace
   *
   * @param {string} [value=23] - value to be searched
   *
   * **Usage**
   * ```js
   * await workspace.searchForNotebook('Notebook Name');
   * ```
   */
  async searchForNotebook(value: string) {
    await this.page.getByTestId('search-bar').click();
    await this.page.getByTestId('search-bar').pressSequentially(value);
  }

  /**
   * Move notebook from current section to another section
   * @param {string} notebookName - Name of the notebook to be moved
   * @param {string} sectionName - Name of the section to move the notebook to
   *
   * **Usage**
   * ```js
   * await workspace.moveNotebookToSection('Notebook Name', 'Section Name');
   * ```
   */
  async moveNotebookToSection(notebookName: string, sectionName: string) {
    await this.page
      .getByTestId('notebook-list-item')
      .getByText(notebookName)
      .hover();
    await this.page.mouse.down();
    await this.page.getByText(sectionName).hover();
    await this.page.mouse.up();
  }

  /**
   * Change the active section in workspace
   * @param {string} sectionName - Name of the section to be selected
   */
  async selectSection(sectionName: string) {
    await this.page
      .getByTestId('navigation-list-item')
      .getByText(sectionName)
      .click();
  }

  async getPadList(sortByName = false): Promise<PadList> {
    // wait for notebooks to show up
    await this.page.waitForSelector('//main//li//a//strong');

    // eslint-disable-next-line playwright/no-element-handle
    const names = await this.page.$$('//main//li//a//strong');
    const pads: PadList = [];
    for (const name of names) {
      const anchor = (await name.evaluateHandle(
        (elem) => elem.closest('a')!
      )) as ElementHandle;
      pads.push({
        anchor,
        name: (await name.textContent()) ?? '',
        href: await anchor.getAttribute('href'),
      });
    }

    if (sortByName) {
      return pads.sort((a, b) => a.name.localeCompare(b.name));
    }
    return pads;
  }
}
