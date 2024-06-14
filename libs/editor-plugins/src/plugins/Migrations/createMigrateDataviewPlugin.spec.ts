import { createMyPlateEditor } from '@decipad/editor-types';
import { createMigrateDataviewPlugin } from '.';

const editor = createMyPlateEditor({
  plugins: [createMigrateDataviewPlugin()],
});

describe('createMigrateDataviewPlugin', () => {
  it('simple', () => {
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
                name: 'Category',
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
                name: 'Type',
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
                name: 'Budget_Monthly',
              },
            ],
            id: '**ignored**',
            type: 'data-view-tr',
          },
        ],
        id: '**ignored**',
        type: 'data-view',
        varName: 'Other_RecurringCosts',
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
                  "label": "Category",
                  "name": "tbd",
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
                  "label": "Type",
                  "name": "tbd",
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
                  "label": "Budget_Monthly",
                  "name": "tbd",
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
          "varName": "tbd",
        },
      ]
    `);
  });
});
