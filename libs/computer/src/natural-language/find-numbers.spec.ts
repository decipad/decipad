import { findNumberCandidates } from './find-numbers';

it('returns empty array if finds no numbers', () => {
  expect(
    findNumberCandidates('this text has no numbers')
  ).toMatchInlineSnapshot(`Array []`);
});

it('finds integers', () => {
  expect(findNumberCandidates('this is a 42 number')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 2,
        "offset": 10,
        "text": "42",
      },
    ]
  `);
});

it('finds multiple numbers', () => {
  expect(findNumberCandidates("42 1.5 3,7 400'000 25th"))
    .toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 2,
        "offset": 0,
        "text": "42",
      },
      Object {
        "length": 3,
        "offset": 3,
        "text": "1.5",
      },
      Object {
        "length": 3,
        "offset": 7,
        "text": "3,7",
      },
      Object {
        "length": 7,
        "offset": 11,
        "text": "400'000",
      },
      Object {
        "length": 4,
        "offset": 19,
        "text": "25th",
      },
    ]
  `);
});

it.todo('finds ordinals');
it.todo('finds dates');
it.todo('find currencies');
it.todo('finds signed integers');
it.todo('finds decimals');
