/* eslint-disable jest/no-standalone-expect */
import { testWithSandbox as test } from '../../backend-test-sandbox/src';
import { notebookAssistant } from './notebookAssistant';
import template from './__fixtures__/title-and-paragraphs.json';
import stringify from 'json-stringify-safe';

test('searchTemplates', async (ctx) => {
  let newNotebookId: string;
  beforeAll(async () => {
    const gqlService = ctx.graphql.withAuth(await ctx.auth());
    const workspace = (
      await gqlService.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createWorkspace;

    const source = Buffer.from(stringify(template), 'utf-8').toString('base64');

    newNotebookId = (
      await gqlService.mutate({
        mutation: ctx.gql`
          mutation {
            importPad(workspaceId: "${workspace!.id}", source: "${source}") {
              id
            }
          }
        `,
      })
    ).data?.importPad.id;
  }, 120000);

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
          "offset": 0,
          "path": [
            0,
            0,
          ],
          "text": "Stop a Candle Business",
          "type": "insert_text",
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
          id: 'new-paragraph-id',
          type: 'p',
        },
        path: [3],
        type: 'insert_node',
      },
    ]);
  }, 120000);
});
