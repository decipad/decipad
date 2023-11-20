import { BrowserContext, expect, Page, test } from '@playwright/test';
import { focusOnBody, setUp } from '../utils/page/Editor';
import {
  createTable,
  getFromTable,
  deleteTable,
  pasteTabularDataIntoTable,
} from '../utils/page/Table';

test.describe('Table Pasting', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();

    await setUp(
      { page, context },
      {
        createAndNavigateToNewPad: true,
      }
    );
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('creates table', async () => {
    await focusOnBody(page);
    await createTable(page);
  });

  test('pastes tabular data starting from header cell', async () => {
    await pasteTabularDataIntoTable(
      page,
      0,
      0,
      '<table>' +
        '<tr><td>firstHeader</td><td>secondHeader</td></tr>' +
        '<tr><td>one</td><td>two</td></tr>' +
        '</table>'
    );

    expect(await getFromTable(page, 0, 0)).toBe('firstHeader');
    expect(await getFromTable(page, 0, 1)).toBe('secondHeader');
    expect(await getFromTable(page, 1, 0)).toBe('one');
    expect(await getFromTable(page, 1, 1)).toBe('two');
  });

  test('pastes tabular data starting from data cell', async () => {
    await deleteTable(page);
    await createTable(page);

    await pasteTabularDataIntoTable(
      page,
      1,
      0,
      '<table>' +
        '<tr><td>one</td><td>two</td></tr>' +
        '<tr><td>three</td><td>four</td></tr>' +
        '</table>'
    );

    expect(await getFromTable(page, 1, 0)).toBe('one');
    expect(await getFromTable(page, 1, 1)).toBe('two');
    expect(await getFromTable(page, 2, 0)).toBe('three');
    expect(await getFromTable(page, 2, 1)).toBe('four');
  });

  test('pastes tabular data into bottom-right corner of table', async () => {
    await deleteTable(page);
    await createTable(page);

    await pasteTabularDataIntoTable(
      page,
      3,
      2,
      '<table>' +
        '<tr><td>one</td><td>two</td></tr>' +
        '<tr><td>three</td><td>four</td></tr>' +
        '</table>'
    );

    expect(await getFromTable(page, 3, 2)).toBe('one');
    expect(await getFromTable(page, 3, 3)).toBe('two');
    expect(await getFromTable(page, 4, 2)).toBe('three');
    expect(await getFromTable(page, 4, 3)).toBe('four');
  });

  test('pasting overwrites existing cells', async () => {
    await pasteTabularDataIntoTable(
      page,
      0,
      0,
      '<table>' +
        '<tr><td>a1</td><td>b1</td></tr>' +
        '<tr><td>c1</td><td>d2</td></tr>' +
        '</table>'
    );

    await pasteTabularDataIntoTable(
      page,
      0,
      0,
      '<table>' +
        '<tr><td>a2</td><td>b2</td></tr>' +
        '<tr><td>c2</td><td>d2</td></tr>' +
        '</table>'
    );

    expect(await getFromTable(page, 0, 0)).toBe('a2');
    expect(await getFromTable(page, 0, 1)).toBe('b2');
    expect(await getFromTable(page, 1, 0)).toBe('c2');
    expect(await getFromTable(page, 1, 1)).toBe('d2');
  });
});
