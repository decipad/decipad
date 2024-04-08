import { importFromUnknownJson } from './importFromUnknownJson';

it('allows different "types" to be in the same columns', async () => {
  await expect(
    importFromUnknownJson({ hello: ['100', '200', 'not a number'] }, {})
  ).resolves.toMatchObject({
    type: {
      columnNames: ['hello'],
      columnTypes: [
        {
          kind: 'string',
        },
      ],
      indexName: 'hello',
      kind: 'materialized-table',
    },
    value: [['100', '200', 'not a number']],
  });
});

describe('Inferring types', () => {
  it('Infers number columns', async () => {
    await expect(
      importFromUnknownJson({ hello: ['100', '200', '300'] }, {})
    ).resolves.toMatchObject({
      type: {
        columnNames: ['hello'],
        columnTypes: [
          {
            kind: 'number',
            unit: null,
          },
        ],
        indexName: 'hello',
        kind: 'materialized-table',
      },
      value: [['100', '200', '300']],
    });
  });

  it('Infers number columns with units', async () => {
    await expect(
      importFromUnknownJson({ price: ['$100', '$200', '$300'] }, {})
    ).resolves.toMatchObject({
      type: {
        columnNames: ['price'],
        columnTypes: [
          {
            kind: 'number',
            unit: [
              {
                baseQuantity: 'USD',
                baseSuperQuantity: 'currency',
                exp: {
                  d: 1n,
                  infinite: false,
                  n: 1n,
                  s: 1n,
                },
                known: true,
                multiplier: {
                  d: 1n,
                  infinite: false,
                  n: 1n,
                  s: 1n,
                },
                unit: '$',
              },
            ],
          },
        ],
        indexName: 'price',
        kind: 'materialized-table',
      },
      value: [['$100', '$200', '$300']],
    });
  });
});
