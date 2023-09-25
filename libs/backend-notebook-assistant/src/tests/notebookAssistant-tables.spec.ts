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
      'create another table with two columns and 3 rows'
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
                        "text": "Table2",
                      },
                    ],
                    "id": "varname2",
                    "type": "table-var-name",
                  },
                ],
                "id": "caption2",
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
                    "id": "header3",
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
                    "id": "header4",
                    "type": "th",
                  },
                ],
                "id": "headerRow2",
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
                    "id": "cell7",
                    "type": "td",
                  },
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell8",
                    "type": "td",
                  },
                ],
                "id": "row4",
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
                    "id": "cell9",
                    "type": "td",
                  },
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell10",
                    "type": "td",
                  },
                ],
                "id": "row5",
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
                    "id": "cell11",
                    "type": "td",
                  },
                  {
                    "children": [
                      {
                        "text": "",
                      },
                    ],
                    "id": "cell12",
                    "type": "td",
                  },
                ],
                "id": "row6",
                "type": "tr",
              },
            ],
            "id": "table2",
            "type": "table",
          },
          "path": [
            6,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);

  it('can change the variable name of a table', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'change the table variable name to be "MyTableName'
    );

    expect(results).toMatchInlineSnapshot(`
      [
        {
          "offset": 0,
          "path": [
            5,
            0,
            0,
            0,
          ],
          "text": "Table1",
          "type": "remove_text",
        },
        {
          "node": {
            "children": [
              {
                "text": "Table1",
              },
            ],
            "id": "varname1",
            "type": "table-var-name",
          },
          "path": [
            5,
            0,
            0,
          ],
          "type": "remove_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "MyTableName",
              },
            ],
            "id": "varname1",
            "type": "table-var-name",
          },
          "path": [
            5,
            0,
            0,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);

  it('can change a column name', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'change the table second column name to "MySecondColumn"'
    );

    expect(results).toMatchInlineSnapshot(`
      [
        {
          "offset": 0,
          "path": [
            5,
            1,
            1,
            0,
          ],
          "text": "Column 2",
          "type": "remove_text",
        },
        {
          "node": {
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
          "path": [
            5,
            1,
            1,
          ],
          "type": "remove_node",
        },
        {
          "node": {
            "cellType": {
              "kind": "anything",
            },
            "children": [
              {
                "text": "MySecondColumn",
              },
            ],
            "id": "header2",
            "type": "th",
          },
          "path": [
            5,
            1,
            1,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);
});
