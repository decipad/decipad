/* eslint-disable playwright/no-force-option */
import { Page } from '@playwright/test';
import { Timeouts } from '../src';
import { keyPress } from './Editor';

export async function createTable(page: Page) {
  await page.click('[data-testid="paragraph-wrapper"] >> nth=-1');

  await page.keyboard.insertText('/table');

  await page.waitForSelector('[data-slate-editor] [role="menuitem"]');

  await page.click('[data-testid="menu-item-table"]');
  await page.waitForSelector('[data-slate-editor] table');
}

export function tableRowLocator(line: number) {
  const parentType = line === 0 ? 'thead' : 'tbody';
  const lineNumber = line > 0 ? line - 1 : line;

  return `table > ${parentType} > tr:nth-child(${lineNumber + 1})`;
}

export function tableCellLocator(line: number, col = 0) {
  const cellType = line === 0 ? 'th' : 'td';
  return `${tableRowLocator(line)} > ${cellType}:nth-child(${col + 2})`;
}

export function tableCellTextLocator(line: number, col = 0) {
  return `${tableCellLocator(line, col)} span[data-slate-string="true"]`;
}

export async function getFromTable(
  page: Page,
  line: number,
  col?: number,
  formula?: boolean,
  tableName?: string
) {
  const colNumber = col || 0;
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: tableName })
        .first()
        .locator(
          formula
            ? tableCellLocator(line, colNumber)
            : tableCellTextLocator(line, colNumber)
        )
        .textContent()
    : page
        .locator(
          formula
            ? tableCellLocator(line, colNumber)
            : tableCellTextLocator(line, colNumber)
        )
        .textContent();
}

export async function clickCell(
  page: Page,
  line: number,
  tableName?: string,
  col = 0
) {
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);

  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: tableName })
        .first()
        .locator(tableCellLocator(line, col))
        .click({ force: true, delay: 100 })
    : page
        .locator(tableCellLocator(line, col))
        .click({ force: true, delay: 100 });
}

export async function clickCalculateFirstColumn(
  page: Page,
  tableName?: string
) {
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: tableName })
        .first()
        .getByRole('cell', { name: 'Calculate' })
        .first()
        .click({ force: true, delay: 100 })
    : page
        .getByRole('cell', { name: 'Calculate' })
        .first()
        .click({ force: true, delay: 100 });
}

export async function writeInTable(
  page: Page,
  text: string,
  line: number,
  col?: number,
  tableName?: string
) {
  const colNumber = col || 0;
  await clickCell(page, line, tableName, colNumber);
  await clickCell(page, line, tableName, colNumber);
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);
  await page.keyboard.type(text);
}

export function openRowMenu(page: Page, line: number, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: tableName })
        .first()
        .locator(`${tableRowLocator(line)} > th > div > button`)
        .click({ force: true })
    : page
        .locator(`${tableRowLocator(line)} > th > div > button`)
        .click({ force: true });
}

export function focusOnTable(page: Page, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: tableName })
        .first()
        .locator('table > tbody > tr:nth-child(1) > td:nth-child(2)')
        .click()
    : page.locator('table > tbody > tr:nth-child(1) > td:nth-child(2)').click();
}

export async function addRow(page: Page, tableName?: string) {
  focusOnTable(page, tableName);
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);
  page
    .getByRole('button', { name: 'Add row' })
    .click({ force: true, timeout: 500 });
}

export async function removeRow(page: Page, line: number, tableName?: string) {
  focusOnTable(page, tableName);
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);
  await openRowMenu(page, line, tableName);
  await page.locator('span', { hasText: 'Delete' }).click();
}

export async function insertRowAbove(page: Page, line: number) {
  await openRowMenu(page, line);
  await page.locator('span', { hasText: 'Insert Above' }).click();
}

export async function insertRowBelow(page: Page, line: number) {
  await openRowMenu(page, line);
  await page.locator('span', { hasText: 'Insert Below' }).click();
}

export async function addColumn(page: Page, tableName?: string) {
  focusOnTable(page, tableName);
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await page.waitForTimeout(Timeouts.tableDelay);
  if (tableName) {
    await page
      .getByRole('textbox')
      .locator('div')
      .filter({ hasText: tableName })
      .first()
      .locator('button[title="Add Column"]')
      .click({ force: true, timeout: 500 });
  } else {
    // eslint-disable-next-line playwright/no-force-option
    await page
      .locator('button[title="Add Column"]')
      .click({ force: true, timeout: 500 });
  }
}

export function openColumnMenu(page: Page, col: number, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: `${tableName}` })
        .first()
        .locator(`${tableRowLocator(0)}`)
        .getByTestId('table-column-menu-button')
        .nth(col)
        .click()
    : page
        .locator(`${tableRowLocator(0)}`)
        .getByTestId('table-column-menu-button')
        .nth(col)
        .click();
}

export function hideTable(page: Page, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: `${tableName}` })
        .first()
        .getByRole('button', { name: 'Hide table' })
        .click()
    : page.getByRole('button', { name: 'Hide table' }).click();
}

export function showTable(page: Page, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: `${tableName}` })
        .first()
        .getByRole('button', { name: 'Show table' })
        .click()
    : page.getByRole('button', { name: 'Show table' }).click();
}

export function hideFormulasTable(page: Page, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: `${tableName}` })
        .first()
        .getByRole('button', { name: 'Hide formulas' })
        .click()
    : page.getByRole('button', { name: 'Hide formulas' }).click();
}

export function showFormulasTable(page: Page, tableName?: string) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: `${tableName}` })
        .first()
        .getByRole('button', { name: 'Show formulas' })
        .click()
    : page.getByRole('button', { name: 'Show formulas' }).click();
}

export async function removeColumn(
  page: Page,
  col: number,
  tableName?: string
) {
  await openColumnMenu(page, col, tableName);
  await page.getByText('Delete column').click();
}

export async function updateDataType(
  page: Page,
  col: number,
  tableName?: string
) {
  await openColumnMenu(page, col, tableName);
  await page.getByText('Change type').click();
  await page.getByRole('menuitem', { name: 'Text' }).click();
}

export async function selectColumnName(
  page: Page,
  col: number,
  tableName?: string
) {
  return tableName
    ? page
        .getByRole('textbox')
        .locator('div')
        .filter({ hasText: `${tableName}` })
        .first()
        .locator(`${tableRowLocator(0)}`)
        .getByTestId('table-column-name')
        .nth(col)
        .dblclick()
    : page
        .locator(`${tableRowLocator(0)}`)
        .getByTestId('table-column-name')
        .nth(col)
        .dblclick();
}

export async function renameColumn(
  page: Page,
  col: number,
  identifier: string,
  tableName?: string
) {
  selectColumnName(page, col, tableName);
  await keyPress(page, 'Backspace');
  await page.keyboard.type(identifier);
}

export async function focusOnTableColumnFormula(
  page: Page,
  filterText?: string
) {
  if (!filterText) {
    await page.getByRole('code').click();
  } else {
    await page.getByRole('code').filter({ hasText: filterText }).click();
  }
}
