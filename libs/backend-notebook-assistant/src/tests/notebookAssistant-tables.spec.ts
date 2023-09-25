/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../../backend-test-sandbox/src';
import { notebookAssistant } from '../notebookAssistant';
import { setupTest } from './_setupTest';
import document from './__fixtures__/simple-with-ui-components.json';
import { Document } from '@decipad/editor-types';

test('notebook assistant simple UI components', async (ctx) => {
  let newNotebookId: string;
  setupTest(ctx, document as Document, ({ notebookId }) => {
    newNotebookId = notebookId;
  });

  it('can add a table', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'add a table with two columns and 3 rows'
    );

    expect(results).toMatchInlineSnapshot(`
      [
        {
          "node": {
            "children": [
              {
                "children": [
                  {
                    "children": [
                      {
                        "text": "Table1",
                      },
                    ],
                    "id": "varname1",
                    "type": "table-var-name",
                  },
                ],
                "id": "caption1",
                "type": "table-caption",
              },
              {
                "children": [
                  {
                    "cellType": {
                      "kind": "anything",
                    },
                    "children": [
                      {
                        "text": "Column 1",
                      },
                    ],
                    "id": "header1",
                    "type": "th",
                  },
                  {
                    "cellType": {
                      "kind": "anything",
                    },
                    "children": [
                      {
                        "text": "Column 2",
                      },
                    ],
                    "id": "header2",
                    "type": "th",
                  },
                ],
                "id": "headerRow1",
                "type": "tr",
              },
              {
                "children": [
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell1",
                    "type": "td",
                  },
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell2",
                    "type": "td",
                  },
                ],
                "id": "row1",
                "type": "tr",
              },
              {
                "children": [
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell3",
                    "type": "td",
                  },
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell4",
                    "type": "td",
                  },
                ],
                "id": "row2",
                "type": "tr",
              },
              {
                "children": [
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell5",
                    "type": "td",
                  },
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell6",
                    "type": "td",
                  },
                ],
                "id": "row3",
                "type": "tr",
              },
            ],
            "id": "table1",
            "type": "table",
          },
          "path": [
            5,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);
});
