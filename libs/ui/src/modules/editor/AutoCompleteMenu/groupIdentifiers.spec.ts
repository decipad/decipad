import { expect, it } from 'vitest';
import { groupIdentifiers } from './groupIdentifiers';

it('groups identifiers', () => {
  expect(
    groupIdentifiers(
      [
        {
          name: 'a',
          autocompleteGroup: 'variable',
          kind: 'number',
        },
        {
          name: 'Table1',
          autocompleteGroup: 'variable',
          kind: 'table',
        },
        {
          name: 'Column1',
          autocompleteGroup: 'column',
          kind: 'number',
          inTable: 'Table1',
        },
        {
          name: 'Column2',
          autocompleteGroup: 'column',
          kind: 'number',
          inTable: 'Table1',
        },
      ],

      false,
      null,
      ''
    )
  ).toMatchInlineSnapshot(`
    [
      {
        "items": [
          {
            "focused": false,
            "name": "a",
            "kind": "variable",
            "type": "number",
          },
        ],
        "tableName": undefined,
        "title": "Variables",
      },
      {
        "items": [
          {
            "focused": false,
            "name": "Table1",
            "inTable": "Table1",
            "kind": "variable",
            "type": "table",
          },
          {
            "focused": false,
            "name": "Column1",
            "inTable": "Table1",
            "kind": "column",
            "type": "number",
          },
          {
            "focused": false,
            "name": "Column2",
            "inTable": "Table1",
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
          name: 'a',
          autocompleteGroup: 'variable',
          kind: 'number',
        },
        {
          name: 'Table1',
          autocompleteGroup: 'variable',
          kind: 'table',
        },
        {
          name: 'Column1',
          blockId: 'tableid',
          columnId: 'column1id',
          autocompleteGroup: 'column',
          kind: 'number',
          inTable: 'Table1',
        },
        {
          name: 'Column2',
          blockId: 'tableid',
          columnId: 'column2id',
          autocompleteGroup: 'column',
          kind: 'number',
          inTable: 'Table1',
        },
      ],

      false,
      null,
      'Table1'
    )
  ).toMatchInlineSnapshot(`
    [
      {
        "items": [
          {
            "focused": false,
            "name": "Table1",
            "inTable": "Table1",
            "kind": "variable",
            "type": "table",
          },
          {
            "blockId": "tableid",
            "columnId": "column1id",
            "decoration": "cell",
            "explanation": "The cell Column1",
            "focused": false,
            "name": "Column1",
            "inTable": "Table1",
            "isCell": true,
            "kind": "column",
            "type": "number",
          },
          {
            "blockId": "tableid",
            "columnId": "column1id",
            "explanation": "The column Column1 from table Table1 as a list.",
            "focused": false,
            "name": "Table1.Column1",
            "inTable": "Table1",
            "isCell": false,
            "kind": "column",
            "type": "number",
          },
          {
            "blockId": "tableid",
            "columnId": "column2id",
            "decoration": "cell",
            "explanation": "The cell Column2",
            "focused": false,
            "name": "Column2",
            "inTable": "Table1",
            "isCell": true,
            "kind": "column",
            "type": "number",
          },
          {
            "blockId": "tableid",
            "columnId": "column2id",
            "explanation": "The column Column2 from table Table1 as a list.",
            "focused": false,
            "name": "Table1.Column2",
            "inTable": "Table1",
            "isCell": false,
            "kind": "column",
            "type": "number",
          },
        ],
        "tableName": "Table1",
        "title": "Table1",
      },
      {
        "items": [
          {
            "focused": false,
            "name": "a",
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
