import { jsonPathsFromObject } from './jsonPathsFromObject';

test('jsonPathsFromObject', () => {
  expect(jsonPathsFromObject({})).toMatchInlineSnapshot(`Array []`);
  expect(jsonPathsFromObject({ a: 1, b: 2 })).toMatchInlineSnapshot(`
    Array [
      "a",
      "b",
    ]
  `);
  expect(
    jsonPathsFromObject({ a: [1, 2, 3], b: { c: 4, d: [5, 6, 7], e: 'hey' } })
  ).toMatchInlineSnapshot(`
    Array [
      "a",
      "a[0]",
      "a[1]",
      "a[2]",
      "b.c",
      "b.d",
      "b.d[0]",
      "b.d[1]",
      "b.d[2]",
      "b.e",
    ]
  `);
});
