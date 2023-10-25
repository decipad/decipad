import { Page, expect, test } from '@playwright/test';
import { PlaywrightManagerFactory } from './manager';
import { snapshot } from '../utils/src';

test.describe('structured input and calculations @calculation-blocks', () => {
  test.afterEach(async ({ page }) => {
    await page.close();
  });

  test('advanced calculation blocks (old codelines) @advanced-formulas', async ({
    page,
  }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await test.step('calculates 1 + 1', async () => {
      await manager.AdvancedCalc.Create('1 + 1');
      await expect(
        page.getByTestId('code-line').last().getByTestId('number-result:2')
      ).toBeVisible();
    });

    await test.step('creates variable', async () => {
      await manager.AdvancedCalc.Create('MyVar = 68 + 1');
      await expect(
        page.getByTestId('code-line').last().getByTestId('number-result:69')
      ).toBeVisible();
    });

    await test.step('opens autocomplete menu for incomplete variable expressions', async () => {
      await manager.AdvancedCalc.Create('NewVar = 1 + My');
      await expect(page.getByTestId('autocomplete-tooltip')).toBeVisible();
      // Wait for result to appear. Avoids flaky snapshots.
      await page
        .getByTestId('autocomplete-group:Variables')
        .getByText('MyVar')
        .waitFor();
      await snapshot(page as Page, 'Auto Complete Menu: Open');
    });

    await test.step('completes variable with autocomplete', async () => {
      await expect(
        page.getByTestId('autocomplete-group:Variables').getByText('MyVar')
      ).toBeVisible();
      await page
        .getByTestId('autocomplete-group:Variables')
        .getByText('MyVar')
        .click();
      await expect(
        page.getByTestId('code-line').last().getByTestId('number-result:70')
      ).toBeVisible();
      await expect(
        page.getByTestId('code-line').getByText('MyVar')
      ).toHaveCount(2);
    });

    await test.step('enter does a soft break inside parentesis', async () => {
      const lineText = '(10 + 2)';
      await page.keyboard.press('ArrowDown');
      await manager.AdvancedCalc.Create(lineText);

      const lineBefore = await manager.AdvancedCalc.GetNthText(-1);
      expect(lineBefore).toContain(lineText);

      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Enter');

      const [left, right] = [lineText.slice(0, -2), lineText.slice(-2)];
      const brokenLine = `${left}\n${right}`;

      const lineAfter = await manager.AdvancedCalc.GetNthText(-1);
      expect(lineAfter).toContain(brokenLine);
      await expect(
        page.getByTestId('code-line').last().getByTestId('number-result:12')
      ).toBeVisible();
    });

    await test.step('enter moves caret to the end', async () => {
      const lineText = '3 + 7';
      await page.keyboard.press('ArrowDown');
      await manager.AdvancedCalc.Create(lineText);

      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');

      const caretBefore = await manager.GetCaretPosition();

      await page.keyboard.press('Enter');

      const caretAfter = await manager.GetCaretPosition();
      expect(caretBefore).toBeDefined();
      expect(caretAfter).toBe(caretBefore! + 2);
      await expect(
        page.getByTestId('code-line').last().getByTestId('number-result:10')
      ).toBeVisible();
    });

    await test.step('shift+enter adds new advanced formula below', async () => {
      const lineText = 'a = 15';
      await page.keyboard.press('ArrowDown');
      await manager.AdvancedCalc.Create(lineText);

      const advancedCalculations = await page.getByTestId('code-line').count();
      await page.keyboard.press('Shift+Enter');
      await expect(page.getByTestId('code-line')).toHaveCount(
        advancedCalculations + 1
      );
      await expect(
        page.getByTestId('code-line').getByTestId('number-result:15')
      ).toBeVisible();
    });
  });

  test('numbers and formula blocks (Structured Input) @formulas', async ({
    page,
  }) => {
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
