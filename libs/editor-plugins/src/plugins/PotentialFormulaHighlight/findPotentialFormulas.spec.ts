import {
  findPotentialFormulas,
  isPotentialFormula,
} from './findPotentialFormulas';

it('finds whether it can parse some part of the text', () => {
  expect(isPotentialFormula('+'));
  expect(isPotentialFormula('1 + ')).toEqual('incomplete');
  expect(isPotentialFormula('1 * 7 / 9 *')).toEqual('incomplete');
  expect(isPotentialFormula('1 + 123')).toEqual(true);
  expect(isPotentialFormula('1 + 123 meters')).toEqual(false);
});

const testFindFormulas = (str: string) =>
  [...findPotentialFormulas(str)].map((range) =>
    str.slice(range.anchor, range.focus)
  );

it('finds simple expressions in strings', () => {
  expect(testFindFormulas('1 + 1')).toMatchInlineSnapshot(`
    Array [
      "1 + 1",
    ]
  `);

  expect(
    testFindFormulas(
      'So I went around and looked for 1 + 123 tons of meatloaf for my birthday party'
    )
  ).toMatchInlineSnapshot(`
    Array [
      "1 + 123",
    ]
  `);

  expect(testFindFormulas('1')).toMatchInlineSnapshot(`
    Array [
      "1",
    ]
  `);

  expect(testFindFormulas('1 lone')).toMatchInlineSnapshot(`
    Array [
      "1",
    ]
  `);

  expect(testFindFormulas('lone 1')).toMatchInlineSnapshot(`
    Array [
      "1",
    ]
  `);

  expect(testFindFormulas('Two numbers 68 + 1 and 123%'))
    .toMatchInlineSnapshot(`
      Array [
        "68 + 1",
        "123%",
      ]
    `);
});

it('resists token errors', () => {
  expect(testFindFormulas(`A quote ' and a 4`)).toMatchInlineSnapshot(`
    Array [
      "4",
    ]
  `);
});

it('finds assignments', () => {
  expect(testFindFormulas('things = 123 + 1 of grams of stuff'))
    .toMatchInlineSnapshot(`
      Array [
        "things = 123 + 1",
      ]
    `);
});
