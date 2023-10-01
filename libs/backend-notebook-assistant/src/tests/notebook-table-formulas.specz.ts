/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../../backend-test-sandbox/src';
import { notebookAssistant } from '../notebookAssistant/notebookAssistant';
import { setupTest } from './_setupTest';
import document from './__fixtures__/tables.json';
import { Document } from '@decipad/editor-types';

test('notebook assistant simple UI components', async (ctx) => {
  let newNotebookId: string;
  setupTest(ctx, document as Document, ({ notebookId }) => {
    newNotebookId = notebookId;
  });

  it('can add a formula column', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'add a column to the table that calculates the sum of the EBITDA and Capex columns'
    );

    expect(results).toMatchInlineSnapshot(`
      [
        {
          "newProperties": {
            "cellType": undefined,
          },
          "node": {
            "aggregation": "Average",
            "cellType": {
              "kind": "number",
              "unit": [
                {
                  "baseQuantity": "usdollar",
                  "baseSuperQuantity": "currency",
                  "exp": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "known": true,
                  "multiplier": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "unit": "usdollar",
                },
              ],
            },
            "children": [
              {
                "text": "EBITDA",
              },
            ],
            "id": "3syUkRqRBnHrZGUZFNd81",
            "type": "th",
          },
          "path": [
            1,
            1,
            2,
          ],
          "properties": {
            "cellType": {
              "kind": "number",
              "unit": [
                {
                  "baseQuantity": "usdollar",
                  "baseSuperQuantity": "currency",
                  "exp": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "known": true,
                  "multiplier": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "unit": "usdollar",
                },
              ],
            },
          },
          "type": "set_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "EBITDA + Capex",
              },
            ],
            "columnId": "new_column_id",
            "id": "new_column_id",
            "type": "table-column-formula",
          },
          "path": [
            1,
            0,
            4,
          ],
          "type": "insert_node",
        },
        {
          "newProperties": {
            "cellType": {
              "kind": "number",
              "unit": [
                {
                  "baseQuantity": "usdollar",
                  "baseSuperQuantity": "currency",
                  "exp": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "known": true,
                  "multiplier": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "unit": "usdollar",
                },
              ],
            },
          },
          "node": {
            "aggregation": "Average",
            "children": [
              {
                "text": "EBITDA",
              },
            ],
            "id": "3syUkRqRBnHrZGUZFNd81",
            "type": "th",
          },
          "path": [
            1,
            1,
            2,
          ],
          "properties": {
            "cellType": undefined,
          },
          "type": "set_node",
        },
        {
          "node": {
            "cellType": {
              "kind": "table-formula",
            },
            "children": [
              {
                "text": "EBITDA + Capex",
              },
            ],
            "id": "new_column_id",
            "type": "th",
          },
          "path": [
            1,
            1,
            9,
          ],
          "type": "insert_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "",
              },
            ],
            "id": "new_column_id",
            "type": "td",
          },
          "path": [
            1,
            2,
            9,
          ],
          "type": "insert_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "",
              },
            ],
            "id": "new_column_id",
            "type": "td",
          },
          "path": [
            1,
            3,
            9,
          ],
          "type": "insert_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "",
              },
            ],
            "id": "new_column_id",
            "type": "td",
          },
          "path": [
            1,
            4,
            9,
          ],
          "type": "insert_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "",
              },
            ],
            "id": "new_column_id",
            "type": "td",
          },
          "path": [
            1,
            5,
            9,
          ],
          "type": "insert_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "",
              },
            ],
            "id": "new_column_id",
            "type": "td",
          },
          "path": [
            1,
            6,
            9,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 360000);

  it('can change a formula column', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'change the last column to calculate the average of the EBITDA column instead'
    );

    expect(results).toMatchInlineSnapshot(`
      [
        {
          "newProperties": {
            "cellType": undefined,
          },
          "node": {
            "cellType": {
              "kind": "number",
              "unit": [
                {
                  "baseQuantity": "usdollar",
                  "baseSuperQuantity": "currency",
                  "exp": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "known": true,
                  "multiplier": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "unit": "usdollar",
                },
              ],
            },
            "children": [
              {
                "text": "EBITDA",
              },
            ],
            "id": "3syUkRqRBnHrZGUZFNd81",
            "type": "th",
          },
          "path": [
            1,
            1,
            2,
          ],
          "properties": {
            "cellType": {
              "kind": "number",
              "unit": [
                {
                  "baseQuantity": "usdollar",
                  "baseSuperQuantity": "currency",
                  "exp": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "known": true,
                  "multiplier": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "unit": "usdollar",
                },
              ],
            },
          },
          "type": "set_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "Average EBITDA",
              },
            ],
            "columnId": "3syUkRqRBnHrZGUZFNd81",
            "id": "new_column_id",
            "type": "table-column-formula",
          },
          "path": [
            1,
            0,
            4,
          ],
          "type": "insert_node",
        },
        {
          "newProperties": {
            "cellType": {
              "kind": "number",
              "unit": [
                {
                  "baseQuantity": "usdollar",
                  "baseSuperQuantity": "currency",
                  "exp": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "known": true,
                  "multiplier": {
                    "d": "1",
                    "infinite": false,
                    "n": "1",
                    "s": "1",
                  },
                  "unit": "usdollar",
                },
              ],
            },
          },
          "node": {
            "children": [
              {
                "text": "EBITDA",
              },
            ],
            "id": "3syUkRqRBnHrZGUZFNd81",
            "type": "th",
          },
          "path": [
            1,
            1,
            2,
          ],
          "properties": {
            "cellType": undefined,
          },
          "type": "set_node",
        },
      ]
    `);
  }, 360000);
});
