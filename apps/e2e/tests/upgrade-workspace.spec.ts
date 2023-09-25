import { BrowserContext, expect, test, Page } from '@playwright/test';
import { setUp } from '../utils/page/Home';
import { Timeouts, withPeriumUser } from '../utils/src';

test.describe('upgrade workspace', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await setUp(page);
    context = page.context();
  });

  test.afterAll(async () => {
    await page.close();
  });
  test('login to premium workspace', async () => {
    await setUp(page);
    // this test assumes @n1n.co account get their first workspace upgrade to premium automatically
    await withPeriumUser({ page, context });
    await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
  });

  test('check pro workspace ui', async () => {
    expect(await page.getByTestId('workspace-plan').textContent()).toContain(
      '1 member • Pro Plan'
    );
    await expect(page.getByTestId('workspace_upgrade_pro')).toBeHidden();
    page.getByTestId('invite-team-button').click();
    await expect(page.getByTestId('workspace-members-modal')).toBeVisible();
    expect(page.url()).toMatch(/\/members$/);
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.syncDelay);
    page.getByTestId('closable-modal').click();
    await expect(page.getByTestId('workspace-members-modal')).toBeHidden();
    page.getByTestId('manage_members').click();
    await expect(page.getByTestId('workspace-members-modal')).toBeVisible();
    expect(page.url()).toMatch(/\/members$/);
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.syncDelay);
    page.getByTestId('closable-modal').click();
    await expect(page.getByTestId('workspace-members-modal')).toBeHidden();
  });

  test('Create a workspace', async () => {
    await page.getByTestId('workspace-selector-button').click();
    await page.getByTestId('create-workspace-button').click();
    await page.getByPlaceholder('Team workspace').click();
    await page.getByPlaceholder('Team workspace').fill('Free workspace');
    await page.getByRole('button', { name: 'Create Workspace' }).click();
    await expect(page.getByTestId('workspace-hero-title')).toHaveText(
      'Welcome toFree workspace'
    );
  });

  test('check free workspace ui', async () => {
    expect(await page.getByTestId('workspace-plan').textContent()).toContain(
      '1 member • Free plan'
    );
    await expect(page.getByTestId('workspace_upgrade_pro')).toBeVisible();
    page.getByTestId('invite-team-button').click();
    await expect(page.getByTestId('upgrade-pro-modal')).toBeVisible();
    expect(page.url()).toMatch(/\/members$/);
    page.getByTestId('closable-modal').click();
    await expect(page.getByTestId('workspace-members-modal')).toBeHidden();
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.syncDelay);
    page.getByTestId('manage_members').click();
    await expect(page.getByTestId('upgrade-pro-modal')).toBeVisible();
    expect(page.url()).toMatch(/\/members$/);
  });
});
