import { groupIdentifiers } from './groupIdentifiers';

it('groups identifiers', () => {
  expect(
    groupIdentifiers(
      [
        {
          identifier: 'a',
          kind: 'variable',
          type: 'number',
        },
        {
          identifier: 'Column1',
          kind: 'column',
          type: 'number',
          inTable: 'Table1',
        },
        {
          identifier: 'Column2',
          kind: 'column',
          type: 'number',
          inTable: 'Table1',
        },
      ],

      false,
      null,
      ''
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "items": Array [
          Object {
            "blockId": undefined,
            "focused": false,
            "identifier": "a",
            "kind": "variable",
            "type": "number",
          },
        ],
        "tableName": undefined,
        "title": "Variables",
      },
      Object {
        "items": Array [
          Object {
            "blockId": undefined,
            "focused": false,
            "identifier": "Column1",
            "kind": "column",
            "type": "number",
          },
          Object {
            "blockId": undefined,
            "focused": false,
            "identifier": "Column2",
            "kind": "column",
            "type": "number",
          },
        ],
        "tableName": "Table1",
        "title": "Table1",
      },
    ]
  `);
});

it('Places my table columns first', () => {
  expect(
    groupIdentifiers(
      [
        {
          identifier: 'a',
          kind: 'variable',
          type: 'number',
        },
        {
          identifier: 'Column1',
          kind: 'column',
          type: 'number',
          inTable: 'Table1',
        },
        {
          identifier: 'Column2',
          kind: 'column',
          type: 'number',
          inTable: 'Table1',
        },
      ],

      false,
      null,
      'Table1'
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "items": Array [
          Object {
            "blockId": undefined,
            "focused": false,
            "identifier": "Column1",
            "kind": "column",
            "type": "number",
          },
          Object {
            "blockId": undefined,
            "focused": false,
            "identifier": "Column2",
            "kind": "column",
            "type": "number",
          },
        ],
        "tableName": "Table1",
        "title": "Table1",
      },
      Object {
        "items": Array [
          Object {
            "blockId": undefined,
            "focused": false,
            "identifier": "a",
            "kind": "variable",
            "type": "number",
          },
        ],
        "tableName": undefined,
        "title": "Variables",
      },
    ]
  `);
});
