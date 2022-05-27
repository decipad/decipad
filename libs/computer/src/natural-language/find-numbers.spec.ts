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

it('finds decimals', () => {

});


it('finds ordinals', () => {
  expect(findNumberCandidates('Christmas is on the 25th.'))
    .toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 4,
        "offset": 20,
        "text": "25th",
      },
    ]
  `);
});
it('finds numeric dates', () => {
  expect(findNumberCandidates('Today is 05/27/22, 27-05-22 or 2022.05.27'))
    .toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 8,
        "offset": 9,
        "text": "05/27/22",
      },
      Object {
        "length": 8,
        "offset": 19,
        "text": "27-05-22",
      },
      Object {
        "length": 10,
        "offset": 31,
        "text": "2022.05.27",
      },
    ]
  `);
});
it.todo('find currencies');
it('finds signed integers', () => {
  expect(findNumberCandidates('Below -5 or above +10')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 2,
        "offset": 6,
        "text": "-5",
      },
      Object {
        "length": 3,
        "offset": 18,
        "text": "+10",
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
