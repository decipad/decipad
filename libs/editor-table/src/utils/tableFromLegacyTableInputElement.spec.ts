import {
  ELEMENT_TABLE_INPUT,
  TableData,
  TableInputElement,
} from '@decipad/editor-types';
import { F } from '@decipad/editor-utils';
import { tableFromLegacyTableInputElement } from './tableFromLegacyTableInputElement';

describe('tableFromLegacyTableInputElement', () => {
  it('translates table data into a table element', () => {
    const tableData: TableData = {
      variableName: 'tableVarName',
      columns: [
        {
          columnName: 'firstColumn',
          cellType: {
            kind: 'number',
            unit: {
              type: 'units',
              args: [
                {
                  unit: 'bananas',
                  exp: F(1),
                  multiplier: F(1),
                  known: false,
                },
              ],
            },
          },
          cells: ['1', '2', '3'],
        },
        {
          columnName: 'secondColumn',
          cellType: {
            kind: 'string',
          },
          cells: ['str 1', 'str 2', 'str 3'],
        },
        {
          columnName: 'thirdColumn',
          cellType: {
            kind: 'date',
            date: 'day',
          },
          cells: ['date(2020-01-01)', 'date(2020-02-01)', 'date(2020-03-01)'],
        },
      ],
    };
    const tableInput: TableInputElement = {
      id: 'tableid',
      type: ELEMENT_TABLE_INPUT,
      tableData,
      children: [{ text: '' }],
    };
    expect(tableFromLegacyTableInputElement(tableInput)).toMatchObject({
      type: 'table',
      id: 'tableid',
      variableName: 'tableVarName',
      children: [
        {
          children: [
            {
              cellType: {
                kind: 'number',
                unit: {
                  type: 'units',
                  args: [
                    {
                      exp: {
                        d: 1n,
                        n: 1n,
                        s: 1n,
                      },
                      known: false,
                      multiplier: {
                        d: 1n,
                        n: 1n,
                        s: 1n,
                      },
                      unit: 'bananas',
                    },
                  ],
                },
              },
              children: [
                {
                  text: 'firstColumn',
                },
              ],
              type: 'th',
            },
            {
              cellType: {
                kind: 'string',
              },
              children: [
                {
                  text: 'secondColumn',
                },
              ],
              type: 'th',
            },
            {
              cellType: {
                date: 'day',
                kind: 'date',
              },
              children: [
                {
                  text: 'thirdColumn',
                },
              ],
              type: 'th',
            },
          ],
          type: 'tr',
        },
        {
          children: [
            {
              type: 'td',
              children: [
                {
                  text: '1',
                },
              ],
            },
            {
              type: 'td',
              children: [
                {
                  text: 'str 1',
                },
              ],
            },
            {
              type: 'td',
              children: [
                {
                  text: 'date(2020-01-01)',
                },
              ],
            },
          ],
          type: 'tr',
        },
        {
          children: [
            {
              type: 'td',
              children: [
                {
                  text: '2',
                },
              ],
            },
            {
              type: 'td',
              children: [
                {
                  text: 'str 2',
                },
              ],
            },
            {
              type: 'td',
              children: [
                {
                  text: 'date(2020-02-01)',
                },
              ],
            },
          ],
          type: 'tr',
        },
        {
          type: 'tr',
          children: [
            {
              type: 'td',
              children: [
                {
                  text: '3',
                },
              ],
            },
            {
              type: 'td',
              children: [
                {
                  text: 'str 3',
                },
              ],
            },
            {
              type: 'td',
              children: [
                {
                  text: 'date(2020-03-01)',
                },
              ],
            },
          ],
        },
      ],
    });
  });
});
