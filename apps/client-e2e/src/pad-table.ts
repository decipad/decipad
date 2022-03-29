import {
  focusOnBody,
  waitForEditorToLoad,
  createTable,
  keyPress,
  writeInTable,
  goToPlayground,
} from './page-utils/Pad';

describe('pad table', () => {
  beforeAll(goToPlayground);
  beforeAll(() => waitForEditorToLoad());

  it('creates a table', async () => {
    expect(await page.$('[contenteditable] table')).toBe(null);

    await focusOnBody();
    await createTable();

    expect(await page.waitForSelector('[contenteditable] table')).not.toBe(
      null
    );
  });

  it('can name a table using [tab]s', async () => {
    await page.click('[placeholder="TableName"]');
    await page.keyboard.type('A');
    await keyPress('Enter');
    const tableTitle = await page.getAttribute(
      'input[placeholder="TableName"]',
      'value'
    );
    expect(tableTitle).toBe('A');
  });

  it('can rename a table', async () => {
    keyPress('Tab');
    await page.click('[placeholder="TableName"]');
    await page.fill('[placeholder="TableName"]', 'B');
    await keyPress('Enter');
    const tableTitle = await page.getAttribute(
      'input[placeholder="TableName"]',
      'value'
    );
    expect(tableTitle).toBe('B');
  });

  it('can fill a table', async () => {
    await writeInTable('X', 0);
    await writeInTable('1', 1);
    await writeInTable('2', 2);
    await writeInTable('3', 3);

    const row1 = await page
      .locator('table > tbody > tr:nth-child(1) > td:nth-child(1)')
      .textContent();
    const row2 = await page
      .locator('table > tbody > tr:nth-child(2) > td:nth-child(1)')
      .textContent();
    const row3 = await page
      .locator('table > tbody > tr:nth-child(3) > td:nth-child(1)')
      .textContent();

    expect(row1).toBe('1');
    expect(row2).toBe('2');
    expect(row3).toBe('3');
  });

  it('can delete a row', async () => {
    const delete3 = await page.$(':nth-match(button:has-text("Minus"), 3)');
    await delete3?.click();

    const row1 = await page
      .locator('table > tbody > tr:nth-child(1) > td:nth-child(1)')
      .textContent();
    const row2 = await page
      .locator('table > tbody > tr:nth-child(2) > td:nth-child(1)')
      .textContent();

    expect(row1).toBe('1');
    expect(row2).toBe('2');
  });

  it('can add a new row', async () => {
    await page.click('text=CreateAdd row');
    await page.waitForTimeout(2000);
    await page
      .locator('table > tbody > tr:nth-child(3) > td:nth-child(1)')
      .click();
    await writeInTable('7', 3, 0);

    const row3 = await page
      .locator('table > tbody > tr:nth-child(3) > td:nth-child(1)')
      .textContent();

    expect(row3).toBe('7');
  });

  it('can add a new column', async () => {
    await page.waitForTimeout(2000);
    await page.click('th button:has-text("Create")');
    await page.waitForTimeout(2000);
    await writeInTable('Y', 0, 1);
    await writeInTable('2020-01-01', 1, 1);
    await writeInTable('2020-02-01', 2, 1);
    await writeInTable('2020-03-01', 3, 1);

    const row1 = await page
      .locator('table > tbody > tr:nth-child(1) > td:nth-child(2)')
      .textContent();
    const row2 = await page
      .locator('table > tbody > tr:nth-child(2) > td:nth-child(2)')
      .textContent();
    const row3 = await page
      .locator('table > tbody > tr:nth-child(3) > td:nth-child(2)')
      .textContent();

    expect(row1).toBe('2020-01-01');
    expect(row2).toBe('2020-02-01');
    expect(row3).toBe('2020-03-01');
  });

  it.todo('has more meaningful css selectors');
  it.todo('can change type to incompatible type');
  it.todo('cannot create a variable named `B`');
  it.todo('can apply the function `sum` to a thing typed as number');
  it.todo('can delete a column');
});
