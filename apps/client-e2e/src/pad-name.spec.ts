import { setUp, getPadName, waitForEditorToLoad } from './page-utils/Pad';

describe('Pad name', () => {
  beforeAll(async () => {
    await setUp();
  });

  test('pad name starts empty', async () => {
    expect(await getPadName()).toBe('');
  });

  test('can type pad name', async () => {
    await page.keyboard.type('hello world!');
    await page.keyboard.press('Enter');
    await page.waitForRequest('/graphql');
    expect(await getPadName()).toBe('hello world!');
  });

  test('pad name got saved', async () => {
    await page.reload();
    await waitForEditorToLoad();
    expect(await getPadName()).toBe('hello world!');
  });

  test('can change name', async () => {
    await page.reload();
    await waitForEditorToLoad();
    const padName = await getPadName();
    expect(padName).toBe('hello world!');
    for (const _char of padName) {
      await page.keyboard.press('ArrowRight');
    }
    await page.keyboard.press('Backspace');
    await page.keyboard.type(' again!');
    await page.keyboard.press('Enter');
    await page.waitForRequest('/graphql');
    expect(await getPadName()).toBe('hello world again!');
  });

  test('pad name got renamed', async () => {
    await page.reload();
    await waitForEditorToLoad();
    expect(await getPadName()).toBe('hello world again!');
  });

  test.todo('can type on pad body');
  test.todo('body got saved');
});
