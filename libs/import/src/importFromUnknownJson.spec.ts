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

describe('single json values and infers correct type', () => {
  it('parses strings', async () => {
    await expect(importFromUnknownJson('hello', {})).resolves.toMatchObject({
      type: {
        kind: 'string',
      },
      value: 'hello',
    });
  });
  it('parses numbers', async () => {
    await expect(importFromUnknownJson('250', {})).resolves.toMatchObject({
      type: {
        kind: 'number',
        unit: null,
      },
      value: '250',
    });
  });
  it('parses booleans', async () => {
    await expect(importFromUnknownJson('true', {})).resolves.toMatchObject({
      type: {
        kind: 'boolean',
      },
      value: true,
    });
  });
});

describe('Nested objects', () => {
  it('can import nested JSON objects', async () => {
    await expect(
      importFromUnknownJson({ hello: [{ world: 'a string' }] }, {})
    ).resolves.toMatchObject({
      type: {
        columnNames: ['hello'],
        columnTypes: [
          {
            columnNames: ['world'],
            columnTypes: [
              {
                kind: 'string',
              },
            ],
            indexName: 'world',
            kind: 'materialized-table',
          },
        ],
        indexName: 'hello',
        kind: 'materialized-table',
      },
      value: [[[['a string']]]],
    });
  });

  it('can import some nested objects', async () => {
    await expect(
      importFromUnknownJson({ col1: 123, col2: [500, 600, 890] }, {})
    ).resolves.toMatchObject({
      type: {
        columnNames: ['col1', 'col2'],
        columnTypes: [
          {
            kind: 'number',
            unit: null,
          },
          {
            kind: 'number',
            unit: null,
          },
        ],
        indexName: 'col1',
        kind: 'materialized-table',
      },
      value: [[123n], [500n, 600n, 890n]],
    });
  });
});
