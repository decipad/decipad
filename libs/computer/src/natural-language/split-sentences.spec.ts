import { splitSentences } from './split-sentences';

it('Returns empty array if text is empty', () => {
  expect(splitSentences('')).toMatchInlineSnapshot(`Array []`);
});
it('Returns whole string if it cannot be split', () => {
  expect(splitSentences("There's no punctiation here")).toMatchInlineSnapshot(`
    Array [
      Object {
        "end": 27,
        "start": 0,
        "text": "There's no punctiation here",
      },
    ]
  `);
});

it('Split super basic period ended sentences', () => {
  expect(splitSentences('Hello world! Boring shit.')).toMatchInlineSnapshot(`
    Array [
      Object {
        "end": 12,
        "start": 0,
        "text": "Hello world!",
      },
      Object {
        "end": 25,
        "start": 13,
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
        "end": 14,
        "start": 0,
        "text": "This string...",
      },
      Object {
        "end": 25,
        "start": 15,
        "text": "has a lot!",
      },
      Object {
        "end": 40,
        "start": 26,
        "text": "Of sentences?!",
      },
      Object {
        "end": 71,
        "start": 41,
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
        "end": 24,
        "start": 0,
        "text": "My E.T.A. is 15 minutes.",
      },
    ]
  `);
});
