import { getComputer, parseBlockOrThrow } from '@decipad/computer';
import { createMyPlateEditor } from '@decipad/editor-types';
import { createMigrateDataviewPlugin } from '.';

const computer = getComputer();
const editor = createMyPlateEditor({
  plugins: [createMigrateDataviewPlugin(computer)()],
});

describe('createMigrateDataviewPlugin', () => {
  beforeAll(async () => {
    await computer.pushComputeDelta({
      program: {
        upsert: [
          {
            type: 'identified-block',
            id: 'dataViewVarName-1',
            block: parseBlockOrThrow(
              'dataViewVarName = 5',
              'dataViewVarName-1'
            ),
          },
          {
            type: 'identified-block',
            id: 'column1-1',
            block: parseBlockOrThrow('column1 = 5', 'column-1'),
          },
          {
            type: 'identified-block',
            id: 'column2-1',
            block: parseBlockOrThrow('column2 = 5', 'column-2'),
          },
          {
            type: 'identified-block',
            id: 'column3-1',
            block: parseBlockOrThrow('column3 = 5', 'column-3'),
          },
          {
            type: 'identified-block',
            id: 'column4-1',
            block: parseBlockOrThrow('column4 = 5', 'column-4'),
          },
          {
            type: 'identified-block',
            id: 'column5-1',
            block: parseBlockOrThrow('column5 = 5', 'column-5'),
          },
        ],
      },
    });
  });

  it('7DlPaLrn-QUtW2HJrJ2ye.json', () => {
    editor.children = [
      {
        children: [
          {
            children: [
              {
                children: [
                  {
                    text: 'RecurringCosts',
                  },
                ],
                id: '**ignored**',
                type: 'table-var-name',
              },
            ],
            id: '**ignored**',
            type: 'table-caption',
          },
          {
            children: [
              {
                children: [
                  {
                    text: '',
                  },
                ],
                id: '**ignored**',
                type: 'data-view-th',
                cellType: {
                  kind: 'string',
                },
                name: 'column1',
              },
              {
                children: [
                  {
                    text: '',
                  },
                ],
                id: '**ignored**',
                type: 'data-view-th',
                cellType: {
                  kind: 'string',
                },
                name: 'column2',
              },
              {
                children: [
                  {
                    text: '',
                  },
                ],
                id: '**ignored**',
                type: 'data-view-th',
                cellType: {
                  kind: 'number',
                  unit: [
                    {
                      unit: 'USD',
                      exp: {
                        s: '1',
                        n: '1',
                        d: '1',
                      },
                      multiplier: {
                        s: '1',
                        n: '1',
                        d: '1',
                      },
                      known: true,
                      baseQuantity: 'USD',
                      baseSuperQuantity: 'currency',
                    },
                    {
                      unit: 'months',
                      exp: {
                        s: '-1',
                        n: '1',
                        d: '1',
                      },
                      multiplier: {
                        s: '1',
                        n: '1',
                        d: '1',
                      },
                      known: true,
                      baseQuantity: 'month',
                      baseSuperQuantity: 'month',
                    },
                  ],
                },
                name: 'column3',
              },
            ],
            id: '**ignored**',
            type: 'data-view-tr',
          },
        ],
        id: '**ignored**',
        type: 'data-view',
        varName: 'dataViewVarName',
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "children": Array [
                Object {
                  "children": Array [
                    Object {
                      "text": "RecurringCosts",
                    },
                  ],
                  "id": "**ignored**",
                  "type": "data-view-name",
                },
              ],
              "id": "**ignored**",
              "type": "data-view-caption",
            },
            Object {
              "children": Array [
                Object {
                  "cellType": Object {
                    "kind": "string",
                  },
                  "children": Array [
                    Object {
                      "text": "",
                    },
                  ],
                  "id": "**ignored**",
                  "label": "column1",
                  "name": "column1-1",
                  "type": "data-view-th",
                },
                Object {
                  "cellType": Object {
                    "kind": "string",
                  },
                  "children": Array [
                    Object {
                      "text": "",
                    },
                  ],
                  "id": "**ignored**",
                  "label": "column2",
                  "name": "column2-1",
                  "type": "data-view-th",
                },
                Object {
                  "cellType": Object {
                    "kind": "number",
                    "unit": Array [
                      Object {
                        "baseQuantity": "USD",
                        "baseSuperQuantity": "currency",
                        "exp": Object {
                          "d": "1",
                          "n": "1",
                          "s": "1",
                        },
                        "known": true,
                        "multiplier": Object {
                          "d": "1",
                          "n": "1",
                          "s": "1",
                        },
                        "unit": "USD",
                      },
                      Object {
                        "baseQuantity": "month",
                        "baseSuperQuantity": "month",
                        "exp": Object {
                          "d": "1",
                          "n": "1",
                          "s": "-1",
                        },
                        "known": true,
                        "multiplier": Object {
                          "d": "1",
                          "n": "1",
                          "s": "1",
                        },
                        "unit": "months",
                      },
                    ],
                  },
                  "children": Array [
                    Object {
                      "text": "",
                    },
                  ],
                  "id": "**ignored**",
                  "label": "column3",
                  "name": "column3-1",
                  "type": "data-view-th",
                },
              ],
              "id": "**ignored**",
              "type": "data-view-tr",
            },
          ],
          "expandedGroups": Array [],
          "id": "**ignored**",
          "schema": "jun-2024",
          "type": "data-view",
          "varName": "dataViewVarName-1",
        },
      ]
    `);
  });
});
