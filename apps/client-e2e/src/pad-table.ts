import {
  focusOnBody,
  getPadContent,
  setUp,
  waitForEditorToLoad,
  createTable,
  keyPress,
  writeInTable,
} from './page-utils/Pad';

describe('pad table', () => {
  beforeAll(setUp);

  beforeEach(waitForEditorToLoad);

  it('starts with an empty title and an empty body', async () => {
    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'p', text: '' },
    ]);
  });

  it('creates a table', async () => {
    await focusOnBody();
    await createTable();

    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'p', text: '' },
      { type: 'div', text: 'Add row' },
      { type: 'p', text: '' },
    ]);
  });

  it('can name a table using [tab]s', async () => {
    await keyPress('Tab'); // Move `p` block
    await keyPress('Tab');
    await page.keyboard.type('A');
    await keyPress('Enter');
    const tableTitle = await page.getAttribute(
      'input[placeholder="TableName"]',
      'value'
    );
    expect(tableTitle).toBe('A');
  });

  it('can rename a table', async () => {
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
    await writeInTable('X');
    await writeInTable('1');
    await writeInTable('2');
    await writeInTable('3');
    await keyPress('Enter');

    const row1 = await page.getAttribute(':nth-match(input, 3)', 'value');
    const row2 = await page.getAttribute(':nth-match(input, 4)', 'value');
    const row3 = await page.getAttribute(':nth-match(input, 5)', 'value');

    expect(row1).toBe('1');
    expect(row2).toBe('2');
    expect(row3).toBe('3');
  });

  it('can delete a row', async () => {
    const delete3 = await page.$(':nth-match(button:has-text("Minus"), 3)');
    await delete3?.click();

    const row1 = await page.getAttribute(':nth-match(input, 3)', 'value');
    const row2 = await page.getAttribute(':nth-match(input, 4)', 'value');

    expect(row1).toBe('1');
    expect(row2).toBe('2');
  });

  // todo: can add a row
  // todo: can delete a row
  // todo: can delete a column
  // todo: can't create a variable with same name as table `B`
  // todo: can apply sum to a table column
});
