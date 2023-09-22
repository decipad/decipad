/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../../backend-test-sandbox/src';
import { notebookAssistant } from '../notebookAssistant';
import { setupTest } from './_setupTest';
import simplest from './__fixtures__/simplest.json';
import { Document } from '@decipad/editor-types';

test('notebook assistant simple UI components', async (ctx) => {
  let newNotebookId: string;
  setupTest(ctx, simplest as Document, ({ notebookId }) => {
    newNotebookId = notebookId;
  });

  it('can add a slider', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'add a slider with default value of 10, min of 0 and max of 100"'
    );
    expect(results).toMatchInlineSnapshot(`
      [
        {
          "node": {
            "children": [
              {
                "children": [
                  {
                    "text": "Slider Caption",
                  },
                ],
                "id": "sliderCaption",
                "type": "caption",
              },
              {
                "children": [
                  {
                    "text": "10",
                  },
                ],
                "id": "sliderExpression",
                "type": "expression",
              },
              {
                "children": [
                  {
                    "text": "0",
                  },
                  {
                    "text": "100",
                  },
                ],
                "id": "sliderElement",
                "type": "slider",
              },
            ],
            "coerceToType": null,
            "id": "sliderId",
            "type": "def",
            "variant": "slider",
          },
          "path": [
            3,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);
});
