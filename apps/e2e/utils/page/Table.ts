export async function createTable({ page }) {
  await page.click('[data-slate-editor] p >> nth=-1');

  await page.keyboard.insertText('/table');

  await page.waitForSelector('[data-slate-editor] [role="menuitem"]');

  await page.click('text=tableslashTableA table to structure your data');
  await page.waitForSelector('[data-slate-editor] table');
}

export function tableRowLocator({ page }, line: number) {
  const parentType = line === 0 ? 'thead' : 'tbody';
  const lineNumber = line > 0 ? line - 1 : line;
  return `table > ${parentType} > tr:nth-child(${lineNumber + 1})`;
}

export function tableCellLocator({ page }, line: number, col = 0) {
  const cellType = line === 0 ? 'th' : 'td';
  return `${tableRowLocator({ page }, line)} > ${cellType}:nth-child(${
    col + 2
  })`;
}

export function tableCellTextLocator({ page }, line: number, col = 0) {
  return `${tableCellLocator(
    { page },
    line,
    col
  )} span[data-slate-string="true"]`;
}

export async function getFromTable(
  { page },
  line: number,
  col = 0,
  formula = false
) {
  return page
    .locator(
      formula
        ? tableCellLocator({ page }, line, col)
        : tableCellTextLocator({ page }, line, col)
    )
    .textContent();
}

export function clickCell({ page }, line: number, col = 0) {
  return page.locator(tableCellLocator({ page }, line, col)).click();
}

export async function writeInTable(
  { page },
  text: string,
  line: number,
  col = 0
) {
  await clickCell({ page }, line, col);
  await page.keyboard.type(text);
}

export function openRowMenu({ page }, line: number) {
  return page
    .locator(
      `${tableRowLocator({ page }, line)} > th > div > button:nth-child(2)`
    )
    .click();
}

export function addRow({ page }) {
  return page
    .locator('table > tfoot > tr > th > button')
    .click({ force: true });
}

export async function addColumn({ page }) {
  await page.locator('button[title="Add Column"]').click({ force: true });
}

export function openColumnMenu({ page }, col: number) {
  return page.click(
    `${tableRowLocator({ page }, 0)} > th:nth-child(${
      col + 2
    }) button:has-text("Caret down")`
  );
}
