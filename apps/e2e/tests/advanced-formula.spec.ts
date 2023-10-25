import { expect, test } from '@playwright/test';
import { PlaywrightManagerFactory } from './manager';

test.describe('Structured input and calculations', () => {
  test.afterEach(async ({ page }) => {
    await page.close();
  });

  test('Advanced calculation blocks (old codelines)', async ({ page }) => {
    let lineNo = 0;

    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await test.step('Calculates 1 + 1', async () => {
      await manager.AdvancedCalc.Create('1 + 1');
      await expect(
        page.getByTestId('code-line').last().getByTestId('number-result:2')
      ).toBeVisible();
    });

    await test.step('Enter does a soft break inside parentesis', async () => {
      const lineText = '(10 + 2)';
      await page.keyboard.press('ArrowDown');
      await manager.AdvancedCalc.Create(lineText);
      lineNo += 1;

      const lineBefore = await manager.AdvancedCalc.GetNthText(lineNo);
      expect(lineBefore).toContain(lineText);

      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Enter');

      const [left, right] = [lineText.slice(0, -2), lineText.slice(-2)];
      const brokenLine = `${left}\n${right}`;

      const lineAfter = await manager.AdvancedCalc.GetNthText(lineNo);
      expect(lineAfter).toContain(brokenLine);
    });

    await test.step('Enter moves caret to the end', async () => {
      const lineText = '3 + 7';
      await page.keyboard.press('ArrowDown');
      await manager.AdvancedCalc.Create(lineText);
      lineNo += 1;

      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');

      const caretBefore = await manager.GetCaretPosition();

      await page.keyboard.press('Enter');

      const caretAfter = await manager.GetCaretPosition();
      expect(caretBefore).toBeDefined();
      expect(caretAfter).toBe(caretBefore! + 2);
    });

    await test.step('Shift+Enter moves caret to a new code line below', async () => {
      const lineText = 'a = 10';
      await page.keyboard.press('ArrowDown');
      await manager.AdvancedCalc.Create(lineText);
      lineNo += 1;

      await page.keyboard.press('Shift+Enter');
      lineNo += 1;

      await expect(page.getByTestId('code-line')).toHaveCount(lineNo + 1);
    });
  });

  test('Calculation Blocks v2 (Structured Input)', async ({ page }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await test.step('Calculates 1 + 1', async () => {
      await manager.StructuredInput.Create('MyVariable', '1 + 1');
      await expect(
        page
          .getByTestId('codeline-code')
          .last()
          .getByTestId('code-line-result:2')
      ).toBeVisible();
    });

    await test.step('Ensures variable name is unique', async () => {
      await manager.StructuredInput.Create('MyVariable', ' ');
      await manager.SelectLastParagraph();
      // Expected behavior is that the codeline-code will turn MyVariable to MyVariable2
      await expect(
        page.getByText('MyVariable2', { exact: true })
      ).toBeVisible();
    });

    await test.step('Check precise result on hover', async () => {
      await manager.StructuredInput.Create('IrrationalNumber', 'pi');
      await expect(
        page.getByText('IrrationalNumber', { exact: true })
      ).toBeVisible();
      await page.getByTestId('number-result:≈3.14').hover();
      await expect(page.getByText('3.141592653589793')).toBeVisible();
    });
  });
});
