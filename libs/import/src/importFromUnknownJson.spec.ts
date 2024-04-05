import { importFromUnknownJson } from './importFromUnknownJson';

it('allows different "types" to be in the same columns', async () => {
  await expect(
    importFromUnknownJson({ hello: ['100', '200', 'not a number'] }, {})
  ).resolves.toMatchInlineSnapshot(`
    {
      "type": {
        "columnNames": [
          "hello",
        ],
        "columnTypes": [
          {
            "kind": "string",
          },
        ],
        "indexName": "hello",
        "kind": "materialized-table",
      },
      "value": [
        [
          "100",
          "200",
          "not a number",
        ],
      ],
    }
  `);
});

describe('Inferring types', () => {
  it('Infers number columns', async () => {
    await expect(importFromUnknownJson({ hello: ['100', '200', '300'] }, {}))
      .resolves.toMatchInlineSnapshot(`
      {
        "type": {
          "columnNames": [
            "hello",
          ],
          "columnTypes": [
            {
              "kind": "number",
              "unit": null,
            },
          ],
          "indexName": "hello",
          "kind": "materialized-table",
        },
        "value": [
          [
            "100",
            "200",
            "300",
          ],
        ],
      }
    `);
  });
});
