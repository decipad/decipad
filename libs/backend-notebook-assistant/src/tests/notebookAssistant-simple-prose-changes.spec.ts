/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../../backend-test-sandbox/src';
import { notebookAssistant } from '../notebookAssistant';
import { setupTest } from './_setupTest';
import simplest from './__fixtures__/simplest.json';
import { Document } from '@decipad/editor-types';

test('notebook assistant', async (ctx) => {
  let newNotebookId: string;
  setupTest(ctx, simplest as Document, ({ notebookId }) => {
    newNotebookId = notebookId;
  });

  it('can change the title of a notebook', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'change the title text to say "Stop a Candle Business"'
    );
    expect(results).toMatchInlineSnapshot(`
      [
        {
          "offset": 0,
          "path": [
            0,
            0,
          ],
          "text": "🕯Starting a Candle Business",
          "type": "remove_text",
        },
        {
          "node": {
            "children": [
              {
                "text": "🕯Starting a Candle Business",
              },
            ],
            "id": "3JTr-B84cKMnNOYnvHiFi",
            "type": "h1",
          },
          "path": [
            0,
          ],
          "type": "remove_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "Stop a Candle Business",
              },
            ],
            "id": "3JTr-B84cKMnNOYnvHiFi",
            "type": "h1",
          },
          "path": [
            0,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);

  it('can remove a paragraph', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'remove the last paragraph'
    );
    expect(results).toMatchInlineSnapshot(`
      [
        {
          "node": {
            "children": [
              {
                "highlight": true,
                "text": "It looks like I could make a profit ",
              },
              {
                "text": "and some side income based on my assumptions below. Feedback welcome!",
              },
            ],
            "id": "ngIq_tCJClGugubOIsRKT",
            "type": "p",
          },
          "path": [
            2,
          ],
          "type": "remove_node",
        },
      ]
    `);
  }, 120000);

  it('can add a paragraph', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'add a paragraph asking people to follow me on Twitter'
    );
    expect(results).toMatchObject([
      {
        node: {
          children: [
            {
              text: expect.stringContaining('Twitter'),
            },
          ],
          id: expect.any(String),
          type: 'p',
        },
        path: [3],
        type: 'insert_node',
      },
    ]);
  }, 120000);

  it('can change a paragraph', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'change the second paragraph to ask people to follow me on Twitter'
    );
    expect(results).toMatchInlineSnapshot(`
      [
        {
          "offset": 0,
          "path": [
            2,
            1,
          ],
          "text": "and some side income based on my assumptions below. Feedback welcome!",
          "type": "remove_text",
        },
        {
          "offset": 0,
          "path": [
            2,
            0,
          ],
          "text": "It looks like I could make a profit ",
          "type": "remove_text",
        },
        {
          "node": {
            "children": [
              {
                "highlight": true,
                "text": "It looks like I could make a profit ",
              },
              {
                "text": "",
              },
            ],
            "id": "ngIq_tCJClGugubOIsRKT",
            "type": "p",
          },
          "path": [
            2,
          ],
          "type": "remove_node",
        },
        {
          "node": {
            "children": [
              {
                "text": "Follow me on Twitter for updates and more information about my candle-making journey!",
              },
            ],
            "id": "ngIq_tCJClGugubOIsRKT",
            "type": "p",
          },
          "path": [
            2,
          ],
          "type": "insert_node",
        },
      ]
    `);
  }, 120000);

  it('can add a code line to a notebook without code lines', async () => {
    const results = await notebookAssistant(
      newNotebookId,
      'add a code line calculating 3 divided by 4'
    );
    expect(results).toMatchObject([
      {
        node: {
          children: [
            {
              children: [
                {
                  text: '',
                },
              ],
              type: 'structured_varname',
            },
            {
              children: [
                {
                  text: '3 / 4',
                },
              ],
              type: 'code_line_v2_code',
            },
          ],
          id: expect.any(String),
          showResult: true,
          type: 'code_line_v2',
        },
        path: [3],
        type: 'insert_node',
      },
    ]);
  }, 120000);
});
