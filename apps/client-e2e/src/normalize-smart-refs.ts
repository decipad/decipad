import { createCalculationBlockBelow } from './page-utils/Block';
import { setUp, waitForEditorToLoad } from './page-utils/Pad';
import { cleanText } from './utils';

// eslint-disable-next-line jest/no-disabled-tests
describe('normalize smart refs', () => {
  beforeAll(setUp);
  beforeAll(waitForEditorToLoad);

  it('replaces variable name with smart ref', async () => {
    await createCalculationBlockBelow('var = 10');
    await page.keyboard.press('Enter');
    await createCalculationBlockBelow('x = var');
    const smartRef = await page.waitForSelector(
      'span[data-slate-node="element"]'
    );
    const text = await smartRef.textContent();
    expect(cleanText(text)).toBe('var');
  });

  it('creates new bigger smart ref if text after matches a bigger name', async () => {
    await createCalculationBlockBelow('var2 = 20');
    await page.keyboard.press('Enter');
    await createCalculationBlockBelow('y = var');

    const smartRef = (await page.$$('span[data-slate-node="element"]')).pop();
    const text = await smartRef!.textContent();
    expect(cleanText(text)).toBe('var');

    await page.keyboard.type('2');
    const newSmartRef = (
      await page.$$('span[data-slate-node="element"]')
    ).pop();
    const newText = await newSmartRef!.textContent();
    expect(cleanText(newText)).toBe('var2');
  });

  it('removes smart ref if text after does not match a bigger name', async () => {
    await createCalculationBlockBelow('var');

    const smartRef = (await page.$$('span[data-slate-node="element"]')).pop();
    const text = await smartRef!.textContent();
    expect(cleanText(text)).toBe('var');
    const srCount = (await page.$$('span[data-slate-node="element"]')).length;

    await page.keyboard.type('3');
    const newSrCount = (await page.$$('span[data-slate-node="element"]'))
      .length;
    expect(srCount - newSrCount).toBe(1);
  });
});
