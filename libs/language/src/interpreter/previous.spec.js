import { mapWithPrevious } from './previous';
import { Realm } from './Realm';

it('mapWithPrevious', async () => {
  const rows = [1, 2, 4];
  const foundPrevious = [];

  const realm = new Realm();

  const rollySum = await mapWithPrevious(realm, async function* () {
    for (const row of rows) {
      foundPrevious.push([...realm.previousValues]);
      const previousValue =
        realm.previousValues[realm.previousValues.length - 1] || 0;
      yield previousValue + row;
    }
  });

  expect(realm.previousValues).toEqual([1, 3, 7]);
  expect(rollySum).toMatchInlineSnapshot(`
    Array [
      1,
      3,
      7,
    ]
  `);
  expect(foundPrevious).toMatchInlineSnapshot(`
    Array [
      Array [],
      Array [
        1,
      ],
      Array [
        1,
        3,
      ],
    ]
  `);
});
