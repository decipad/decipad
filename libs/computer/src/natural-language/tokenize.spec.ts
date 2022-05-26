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
        "length": 1,
        "offset": 3,
        "text": " ",
      },
      Object {
        "length": 3,
        "offset": 4,
        "text": "two",
      },
      Object {
        "length": 1,
        "offset": 7,
        "text": " ",
      },
      Object {
        "length": 5,
        "offset": 8,
        "text": "three",
      },
    ]
  `);
});
