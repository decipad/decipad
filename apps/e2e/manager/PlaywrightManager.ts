import { Page } from '@playwright/test';
import { SlashCommand } from '@decipad/editor-types';

const Selectors = {
  SpecificNotebook(title: string) {
    return `.notebookList > li:has-text("${title}")`;
  },
  NotebookTitle: '[data-slate-editor] h1',
  NotebookList: '.notebookList > li',
  NewNotebookTestId: 'new-notebook',
  LastParagraph: '',
} as const;

/**
 *
 *
 *
 */
export class PlaywrightManager {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Goes to default workspace.
   */
  public async GoToWorkspace(): Promise<void> {
    if (!this.IsOnWorkspace()) {
      await this.page.goto('/');
    }
    await this.page.waitForSelector(Selectors.NotebookList);
  }

  /**
   * Navigates to a notebook of a specific title on the current workspace,
   * No need to navigate to workspace before.
   */
  public async GoToNotebook(notebookTitle: string): Promise<void> {
    if (!this.IsOnWorkspace()) {
      await this.page.goto('/');
    }

    await this.page.locator(Selectors.SpecificNotebook(notebookTitle)).click();

    await this.page.waitForSelector(Selectors.NotebookTitle);
  }

  /**
   * Creates and navigates to a new notebook.
   */
  public async CreateAndNavNewNotebook(): Promise<void> {
    await this.GoToWorkspace();
    await this.page.getByTestId(Selectors.NewNotebookTestId).click();
    await this.page.waitForSelector(Selectors.NotebookTitle);
  }

  /**
   * Checks if we are currently in the workspace,
   * by matching the URL
   */
  public async IsOnWorkspace(): Promise<boolean> {
    const url = this.page.url();
    return url.match(/\/w\//) !== null;
  }

  public async UseSlashCommands(command: SlashCommand): Promise<void> {}
}
