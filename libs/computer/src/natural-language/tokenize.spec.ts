import { tokenize } from './tokenize';

it('splits on spaces', () => {
  expect(tokenize('one two three')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 3,
        "offset": 0,
        "text": "one",
      },
      Object {
        "length": 3,
        "offset": 4,
        "text": "two",
      },
      Object {
        "length": 5,
        "offset": 8,
        "text": "three",
      },
    ]
  `);
});

it('splits punctuation', () => {
  expect(tokenize('First part, second part.')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 5,
        "offset": 0,
        "text": "First",
      },
      Object {
        "length": 4,
        "offset": 6,
        "text": "part",
      },
      Object {
        "length": 1,
        "offset": 10,
        "text": ",",
      },
      Object {
        "length": 6,
        "offset": 12,
        "text": "second",
      },
      Object {
        "length": 4,
        "offset": 19,
        "text": "part",
      },
      Object {
        "length": 1,
        "offset": 23,
        "text": ".",
      },
    ]
  `);
});

it('does not split numbers with decimal separators', () => {
  expect(tokenize('41.003,05')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 9,
        "offset": 0,
        "text": "41.003,05",
      },
    ]
  `);
  expect(tokenize('41 003.05')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 9,
        "offset": 0,
        "text": "41 003.05",
      },
    ]
  `);
  expect(tokenize("41'003,(05)")).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 11,
        "offset": 0,
        "text": "41'003,(05)",
      },
    ]
  `);
});

it('splits non-number text with parens', () => {
  expect(tokenize('A sentence (with parens).')).toMatchInlineSnapshot(`
    Array [
      Object {
        "length": 1,
        "offset": 0,
        "text": "A",
      },
      Object {
        "length": 8,
        "offset": 2,
        "text": "sentence",
      },
      Object {
        "length": 1,
        "offset": 11,
        "text": "(",
      },
      Object {
        "length": 4,
        "offset": 12,
        "text": "with",
      },
      Object {
        "length": 6,
        "offset": 17,
        "text": "parens",
      },
      Object {
        "length": 1,
        "offset": 23,
        "text": ")",
      },
      Object {
        "length": 1,
        "offset": 24,
        "text": ".",
      },
    ]
  `);
});
