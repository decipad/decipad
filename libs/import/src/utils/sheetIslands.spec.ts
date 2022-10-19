import { Result, SerializedTypes } from '@decipad/computer';
import { ImportResult } from '../types';
import { matrix } from './matrix';
import { findAllIslands } from './sheetIslands';

const sheet = <T extends Result.OneResult>(
  columnCount: number,
  rowCount: number,
  fill: T
): ImportResult => {
  return {
    meta: {
      sheetId: 'sheetid',
      sourceMeta: {
        spreadsheetId: 'sheetid',
        properties: {
          sheetId: 1,
          title: 'title',
        },
        sheets: [],
      },
    },
    result: {
      type: {
        kind: 'table',
        columnNames: Array.from({ length: columnCount }).fill(
          'col'
        ) as string[],
        columnTypes: Array.from({ length: columnCount }).fill({
          kind: 'string',
        }) as SerializedTypes.String[],
      } as Result.Result['type'],
      value: matrix(columnCount, rowCount, fill),
    },
  };
};

describe('findAllIslands', () => {
  it('works on an empty sheet', () => {
    expect(findAllIslands(sheet(0, 0, false))).toMatchInlineSnapshot(
      `Array []`
    );
  });

  it('works on a one cell sheet', () => {
    expect(findAllIslands(sheet(1, 1, 'hey'))).toMatchInlineSnapshot(`
      Array [
        Object {
          "meta": Object {
            "sheetId": "sheetid",
            "sourceMeta": Object {
              "properties": Object {
                "sheetId": 1,
                "title": "title",
              },
              "sheets": Array [],
              "spreadsheetId": "sheetid",
            },
            "sourceUrl": "https://content-sheets.googleapis.com/v4/spreadsheets/sheetid/values/Sheet1!A0%3AA0?majorDimension=COLUMNS&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING&key=AIzaSyC1rl_w_G-RMx6hJJZRJ9rSbyD00POLIEM",
          },
          "result": Object {
            "type": Object {
              "columnNames": Array [
                "col",
              ],
              "columnTypes": Array [
                Object {
                  "kind": "string",
                },
              ],
              "kind": "table",
            },
            "value": Array [
              Array [
                "hey",
              ],
            ],
          },
        },
      ]
    `);
  });
});
