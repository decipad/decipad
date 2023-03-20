import { expect, Page, test } from '@playwright/test';
import waitForExpect from 'wait-for-expect';
import {
  focusOnBody,
  goToPlayground,
  keyPress,
  waitForEditorToLoad,
} from '../utils/page/Editor';
import {
  addColumn,
  addRow,
  createTable,
  focusOnTable,
  getFromTable,
  openColumnMenu,
  openRowMenu,
  writeInTable,
} from '../utils/page/Table';
import { Timeouts } from '../utils/src';

test.describe('Adding tables with keyboard (and more)', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await goToPlayground(page);
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('creates a table', async () => {
    await expect(page.locator('[data-slate-editor] table')).toBeHidden();

    await focusOnBody(page);
    await page.keyboard.insertText('This is some text.');
    await keyPress(page, 'Enter');
    await createTable(page);
  });

  test('can fill a table', async () => {
    await writeInTable(page, '1', 1);
    await writeInTable(page, '2', 2);
    await writeInTable(page, '3', 3);
    expect(await getFromTable(page, 1)).toBe('1');
    expect(await getFromTable(page, 2)).toBe('2');
    expect(await getFromTable(page, 3)).toBe('3');
  });

  test('can delete a row', async () => {
    await openRowMenu(page, 3);
    await page.locator('span', { hasText: 'Delete' }).click();
    expect(await getFromTable(page, 1)).toBe('1');
    expect(await getFromTable(page, 2)).toBe('2');
  });

  test('can add a new row', async () => {
    await focusOnTable(page);
    await addRow(page);
    await writeInTable(page, '7', 3);
    expect(await getFromTable(page, 3)).toBe('7');
  });

  test('can add a new column', async () => {
    await focusOnTable(page);
    await addColumn(page);
    await page.waitForSelector('text="Column4"');
  });

  test('can write spaces in a table cell', async () => {
    await writeInTable(
      page,
      'The rain  in   spain    falls     mainly in the plane!',
      1,
      1
    );
    expect(await getFromTable(page, 1, 1)).toBe(
      'The rain  in   spain    falls     mainly in the plane!'
    );
  });

  test('can change column type to a formula', async () => {
    await openColumnMenu(page, 2);
    await page.locator('[role="menuitem"]:has-text("Change type")').click();
    await page.locator('[role="menuitem"]:has-text("Formula")').click();

    const codeBlock = await page.waitForSelector('section:has-text("=")');

    await codeBlock.waitForSelector('role=code >> text=FormulaColumn3');
  });

  test('formula produced desired output', async () => {
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(500);
    await page.keyboard.type('1 + 1');

    const codeBlock = await page.waitForSelector(
      'section:has-text("Column3 =")'
    );
    await waitForExpect(async () =>
      expect((await codeBlock.innerText()).split('\n')[0]).toBe(
        'Column3 =  1 + 1'
      )
    );
    // splitting on new line removes the text from auto-complete menu

    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.computerDelay);
    expect((await getFromTable(page, 1, 2, true))?.trim()).toBe('2');
  });

  test('add some numbers', async () => {
    await openColumnMenu(page, 3);
    await page.click('[role="menuitem"]:has-text("Change type")');
    await page.click('[role="menuitem"]:has-text("Number")');

    await writeInTable(page, '1', 1, 3);
    await writeInTable(page, '2', 2, 3);
    await writeInTable(page, '3', 3, 3);

    expect(await getFromTable(page, 1, 3)).toEqual('1');
    expect(await getFromTable(page, 2, 3)).toEqual('2');
    expect(await getFromTable(page, 3, 3)).toEqual('3');
  });

  test('can add a formula on those numbers', async () => {
    await addColumn(page);
    await openColumnMenu(page, 4);
    await page.click('[role="menuitem"]:has-text("Change type")');
    await page.click('[role="menuitem"]:has-text("Formula")');
    const codeBlock = await page.waitForSelector(
      'section:has-text("Column5 =")'
    );
    await waitForExpect(async () =>
      expect(await codeBlock.innerText()).toContain('Column5 =')
    );

    await page.keyboard.type('2 / Column4');
  });

  test('get any value from the table, to make sure it has not crashed', async () => {
    await addRow(page);
    expect(await getFromTable(page, 1, 3)).toEqual('1');
  });

  test('doesnt add multiple formula blocks for same column', async () => {
    await addColumn(page);
    await page.click('[data-testid="table-button-showformulas-hideformulas"]');
    await writeInTable(page, '=', 1, 5);
    await writeInTable(page, '=', 1, 5);
    await page.click('[data-testid="table-button-showformulas-hideformulas"]');
    expect(await getFromTable(page, 1, 3)).toEqual('1');
    await writeInTable(page, '=', 1, 5);
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.typing);
    await page.keyboard.type('5 + 4');
    const codeBlock = await page.waitForSelector('section:has-text("=")');
    const codeBlockText = await codeBlock.innerText();
    expect(codeBlockText).toContain(`Column3 =  1 + 1`);
    expect(codeBlockText).toContain(`Column5 =  2 / Column4`);
    expect(codeBlockText).toContain(`Column6 =  5 + 4`);
  });
});
