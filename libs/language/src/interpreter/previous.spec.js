import { makeContext } from '../infer';
import { CURRENT_COLUMN_SYMBOL, mapWithPrevious } from './previous';
import { Realm } from './Realm';

describe('mapWithPrevious', () => {
  const rows = [1, 2, 4];
  const foundPrevious = [];
  let rollySum;
  const realm = new Realm(makeContext());

  beforeAll(async () => {
    rollySum = await mapWithPrevious(realm, new Map(), async function* () {
      for (const row of rows) {
        const previousValue =
          realm.previousRow?.get(CURRENT_COLUMN_SYMBOL) || null;
        foundPrevious.push(previousValue);

        yield (previousValue || 0) + row;
      }
    });
  });

  it('first test', () => {
    expect(realm.previousRow).toEqual(null);
  });

  it('second test', () => {
    expect(rollySum).toMatchInlineSnapshot(`
          Array [
            1,
            3,
            7,
          ]
      `);
  });

  it('third test', () => {
    expect(foundPrevious).toMatchInlineSnapshot(`
      Array [
        null,
        1,
        3,
      ]
    `);
  });
});
