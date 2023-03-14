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
          identifier: 'Table1',
          kind: 'variable',
          type: 'table',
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
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "a",
            "kind": "variable",
            "syntax": undefined,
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
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "Table1",
            "kind": "variable",
            "syntax": undefined,
            "type": "table",
          },
          Object {
            "blockId": undefined,
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "Column1",
            "kind": "column",
            "syntax": undefined,
            "type": "number",
          },
          Object {
            "blockId": undefined,
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "Column2",
            "kind": "column",
            "syntax": undefined,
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
          identifier: 'Table1',
          kind: 'variable',
          type: 'table',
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
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "Table1",
            "kind": "variable",
            "syntax": undefined,
            "type": "table",
          },
          Object {
            "blockId": undefined,
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "Column1",
            "kind": "column",
            "syntax": undefined,
            "type": "number",
          },
          Object {
            "blockId": undefined,
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "Column2",
            "kind": "column",
            "syntax": undefined,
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
            "example": undefined,
            "explanation": undefined,
            "focused": false,
            "formulaGroup": undefined,
            "identifier": "a",
            "kind": "variable",
            "syntax": undefined,
            "type": "number",
          },
        ],
        "tableName": undefined,
        "title": "Variables",
      },
    ]
  `);
});
