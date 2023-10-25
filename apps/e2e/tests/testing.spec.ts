import { test, expect } from '@playwright/test';
import { PlaywrightManager } from './manager';

test.describe('Testinggg', () => {
  test('does some stuff', async ({ page }) => {
    const manager = new PlaywrightManager(page);
    await manager.CreateAndNavNewNotebook();
    await expect(true).toBeFalsy();
  });
});
