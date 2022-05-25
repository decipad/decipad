import { splitSentences } from './split-sentences';

it('Returns empty array if text is empty', () => {
  expect(splitSentences('')).toMatchInlineSnapshot(`Array []`);
});
it('Returns whole string if it cannot be split', () => {
  expect(splitSentences("There's no punctiation here")).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 27,
        "offset": 0,
        "text": "There's no punctiation here",
      },
    ]
  `);
});

it('Split super basic period lengthed sentences', () => {
  expect(splitSentences('Hello world! Boring shit.')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 12,
        "offset": 0,
        "text": "Hello world!",
      },
      Object {
        "length": 12,
        "offset": 13,
        "text": "Boring shit.",
      },
    ]
  `);
});

it('Works on multiline strings', () => {
  expect(
    splitSentences(
      'This string...\nhas a lot! Of sentences?!\nDistributed in\nmultiple lines.'
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 14,
        "offset": 0,
        "text": "This string...",
      },
      Object {
        "length": 10,
        "offset": 15,
        "text": "has a lot!",
      },
      Object {
        "length": 14,
        "offset": 26,
        "text": "Of sentences?!",
      },
      Object {
        "length": 30,
        "offset": 41,
        "text": "Distributed in
    multiple lines.",
      },
    ]
  `);
});

it('Recovers after splitting abbreviations', () => {
  expect(splitSentences('My E.T.A. is 15 minutes.')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 23,
        "offset": 0,
        "text": "My E.T.A. is 15 minutes",
      },
    ]
  `);
});
