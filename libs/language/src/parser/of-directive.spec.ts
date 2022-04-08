import { parse } from '.';

it('parses of directive', () => {
  expect(parse([{ id: 'ofdir', source: 'grams of butter' }]))
    .toMatchInlineSnapshot(`
    Array [
      Object {
        "errors": Array [],
        "id": "ofdir",
        "solutions": Array [
          Object {
            "args": Array [
              Object {
                "args": Array [
                  "of",
                  Array [
                    Object {
                      "args": Array [
                        "grams",
                      ],
                      "end": 4,
                      "start": 0,
                      "type": "ref",
                    },
                    Object {
                      "args": Array [
                        "butter",
                      ],
                      "end": 14,
                      "start": 9,
                      "type": "generic-identifier",
                    },
                  ],
                ],
                "end": Object {
                  "char": 14,
                  "column": 15,
                  "line": 1,
                },
                "start": Object {
                  "char": 0,
                  "column": 1,
                  "line": 1,
                },
                "type": "directive",
              },
            ],
            "end": Object {
              "char": 14,
              "column": 15,
              "line": 1,
            },
            "id": "ofdir",
            "start": Object {
              "char": 0,
              "column": 1,
              "line": 1,
            },
            "type": "block",
          },
        ],
      },
    ]
  `);
});
