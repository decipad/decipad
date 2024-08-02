/* eslint-disable func-names */
/* eslint-disable no-bitwise */
import { describe, expect, it } from 'vitest';
import DeciNumber from '@decipad/number';
import { Result, SerializedType } from '@decipad/language-interfaces';
import chunk from 'lodash/chunk';
import { deserializeResult, SerializedResult, serializeResult } from '.';

describe('serializeResult', () => {
  it('should serialize true', async () => {
    const resultTrue = await serializeResult({
      type: { kind: 'boolean' },
      value: true,
    });

    expect(resultTrue).toEqual({
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([1]),
    });
  });

  it('should serialize false', async () => {
    const resultTrue = await serializeResult({
      type: { kind: 'boolean' },
      value: false,
    });

    expect(resultTrue).toEqual({
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([0]),
    });
  });

  it('should serialize positive integers', async () => {
    const one = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 1n, s: 1n, infinite: false }),
    });

    expect(one).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 2]),
    });
  });

  it('should serialize fractions', async () => {
    const oneThird = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 3n, s: 1 }),
    });

    expect(oneThird).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 6]),
    });
  });

  it('should serialize zero', async () => {
    const zero = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 0n, d: 1n, s: 1n }),
    });
    expect(zero).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 0, 0, 0, 0, 1, 2]),
    });
  });

  it.only('should serialize 1000', async () => {
    const zero = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1000n, d: 1n, s: 1n }),
    });
    expect(zero).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([]),
    });
  });

  it('should serialize negative numbers', async () => {
    const negativeOne = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 1n, s: -1n, infinite: false }),
    });
    expect(negativeOne).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 1, 0, 0, 0, 1, 2]),
    });
    const negativeDenominator = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: -1n, s: 1n, infinite: false }),
    });
    expect(negativeDenominator).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 1, 0, 0, 0, 1, 2]),
    });
    const negativeBoth = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: -1n, s: -1n, infinite: false }),
    });
    expect(negativeBoth).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 2]),
    });
    const negativeSign = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 1n, s: -1n, infinite: false }),
    });
    expect(negativeSign).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 1, 0, 0, 0, 1, 2]),
    });
  });

  it('should serialize infinity', async () => {
    const positiveInfinity = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ infinite: true }),
    });
    expect(positiveInfinity).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 0]),
    });
    const negativeInfinity = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({ s: -1n, infinite: true }),
    });
    expect(negativeInfinity).toEqual({
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 1, 0, 0, 0, 1, 0]),
    });
  });

  it('should serialize a really big number', async () => {
    const result = await serializeResult({
      type: { kind: 'number' },
      value: new DeciNumber({
        n: 1189242266311298097986843979979816113623218530233116691614040514185247022195204198844876946793466766585567122298245572035602893621548531436948744330144832666119212097765405084496547968754459777242608939559827078370950263955706569157083419454002858062607403313379631011615034719463198885425053041533214276391294462878131935095911843534875187464576281961384589513841015342209735295593913297743190460395256449946622801655683395632954250335746706067480413944004242291424530217131889736651046664964054688638890098197338088365806846439851589037623048762666183525318766710116134286078596383357206224471031968005664344925563908503787189022850264597092446163614487870622937450201279974025663717864690129860114283018454698869499915778776199002005n,
        d: 5002009916778775199949688964548103824110689210964687173665204799721020547392260787844163616442907954620582209817873058093655294434665008691301744226027533836958706824316110176678135253816662678403267309851589346486085638808337918900988368864504694666401566379881317120354241922424004493140847606076475330524592365933865561082266499446525930640913477923193955925379022435101483159854831691826754647815784353481195905391318782644921936724123351403505245888913649174305161101369733133047062608582004549143807519656075593620590738707289559398062427779544578697456944805045677902129116662384410334478496341358451263982065302755428922217655856676643976496784488914025912207425814150404161966113320358123263116189799793486897908921136622429811n,
        s: 1n,
      }),
    });

    expect(result).toMatchSnapshot();
  });

  it('should serialize a string', async () => {
    const result = await serializeResult({
      type: { kind: 'string' },
      value: 'Hello, world!',
    });

    expect(result).toEqual({
      type: new BigUint64Array([3n, 0n, 13n]),
      data: new TextEncoder().encode('Hello, world!'),
    });
  });

  it('should serialize a date that has a value', async () => {
    const result = await serializeResult({
      type: { kind: 'date', date: 'day' },
      value: BigInt(new Date('2024-01-01T00:00:00.000Z').getTime()),
    });

    const data = new Uint8Array(9);
    data.set([4], 0);
    data.set(new Uint8Array(new BigInt64Array([1704067200000n]).buffer), 1);

    expect(result).toEqual({
      type: new BigUint64Array([5n, 0n, 9n]),
      data,
    });
  });

  it('should serialize a date that has no value', async () => {
    const result = await serializeResult({
      type: { kind: 'date', date: 'day' },
      value: undefined,
    });

    expect(result).toEqual({
      type: new BigUint64Array([5n, 0n, 1n]),
      data: new Uint8Array([4]),
    });
  });

  it.skip('should serialize a column of bools with compression', async () => {
    const column = await serializeResult({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'boolean' },
      },
      value: async function* () {
        yield true;
        yield false;
        yield true;
      },
    });

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 1n, 3n], // column
        ...[0n | (1n << 63n), 3n, 1n], // booleans
      ]),
      data: new Uint8Array([1, 0, 1]),
    });
  });

  it('should serialize a column of bools without compression', async () => {
    const result = await serializeResult({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'boolean' },
      },
      value: async function* () {
        yield true;
        yield false;
        yield true;
      },
    });

    expect(chunk(Array.from(result.type), 3)).toEqual([
      [4n, 1n, 3n], // column
      [0n, 0n, 1n],
      [0n, 1n, 1n],
      [0n, 2n, 1n],
    ]);
    expect(result.data).toEqual(new Uint8Array([1, 0, 1]));
  });

  it('should serialize a column of strings', async () => {
    const column = await serializeResult({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'string' },
      },
      async *value() {
        yield 'Hello';
        yield 'there';
        yield 'world';
        yield '!';
      },
    });

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 1n, 4n], // column
        ...[3n, 0n, 5n], // Hello
        ...[3n, 5n, 5n], // there
        ...[3n, 10n, 5n], // world
        ...[3n, 15n, 1n], // !
      ]),
      data: new TextEncoder().encode('Hellothereworld!'),
    });
  });

  // Abandoning compressed form for now
  it.skip('should serialize a column of columns of bools', async () => {
    const column = await serializeResult({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: {
          kind: 'column',
          indexedBy: 'number',
          cellType: { kind: 'boolean' },
        },
      },
      async *value() {
        yield async function* () {
          yield true;
          yield false;
        };
        yield async function* () {
          yield false;
          yield true;
        };
      },
    });

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 1n, 4n], // column
        ...[4n | (1n << 63n), 2n, 2n], // 2 x columns, length 2
        ...[0n | (1n << 63n), 2n, 1n], // 2 x booleans, length 1
      ]),
      data: new Uint8Array([1, 0, 0, 1]),
    });
  });

  it('should serialize a column of columns of strings', async () => {
    const column = await serializeResult({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: {
          kind: 'column',
          indexedBy: 'number',
          cellType: { kind: 'string' },
        },
      },
      async *value() {
        yield async function* () {
          yield 'Hello';
          yield 'World!';
        };
        yield async function* () {
          yield 'Deci';
          yield 'Pad';
        };
      },
    });

    expect(chunk(Array.from(column.type), 3)).toEqual([
      [4n, 1n, 2n], // outer column
      [4n, 3n, 2n], // first inner column
      [4n, 5n, 2n], // second inner column
      [3n, 0n, 5n], // Hello
      [3n, 5n, 6n], // World!
      [3n, 11n, 4n], // Deci
      [3n, 15n, 3n], // Pad
    ]);
    expect(column.data).toEqual(new TextEncoder().encode('HelloWorld!DeciPad'));
  });

  // TODO test 3-dimensional strings
  const threeDimensionalStringColumn = {
    type: {
      kind: 'column' as const,
      indexedBy: 'number' as const,
      cellType: {
        kind: 'column' as const,
        indexedBy: 'number' as const,
        cellType: {
          kind: 'column' as const,
          indexedBy: 'number' as const,
          cellType: { kind: 'string' as const },
        },
      },
    },
    async *value() {
      yield async function* () {
        yield async function* () {
          yield 'Short';
          yield 'Longer string';
        };
        yield async function* () {
          yield 'Medium length';
          yield 'Very long string here';
        };
      };
      yield async function* () {
        yield async function* () {
          yield 'Another';
          yield 'Different lengths';
        };
        yield async function* () {
          yield 'Test';
          yield 'Variable string sizes';
        };
      };
    },
  };

  it('should serialize a 3D column of strings with varying lengths', async () => {
    const serialized = await serializeResult(threeDimensionalStringColumn);

    expect(serialized.type.length).toBe(45); // 7 type entries * 3 values each

    expect(Array.from(serialized.type.slice(0, 3))).toEqual([4n, 1n, 2n]); // outer column

    expect(Array.from(serialized.type.slice(3, 6))).toEqual([4n, 3n, 2n]); // first middle column
    expect(Array.from(serialized.type.slice(6, 9))).toEqual([4n, 5n, 2n]); // second middle column

    expect(Array.from(serialized.type.slice(9, 12))).toEqual([4n, 7n, 2n]); // first inner column
    expect(Array.from(serialized.type.slice(12, 15))).toEqual([4n, 9n, 2n]); // second inner column
    expect(Array.from(serialized.type.slice(15, 18))).toEqual([4n, 11n, 2n]); // third inner column
    expect(Array.from(serialized.type.slice(18, 21))).toEqual([4n, 13n, 2n]); // fourth inner column

    expect(Array.from(serialized.type.slice(21, 24))).toEqual([3n, 0n, 5n]); // "Short"
    expect(Array.from(serialized.type.slice(24, 27))).toEqual([3n, 5n, 13n]); // "Longer string"
    expect(Array.from(serialized.type.slice(27, 30))).toEqual([3n, 18n, 13n]); // "Medium length"
    expect(Array.from(serialized.type.slice(30, 33))).toEqual([3n, 31n, 21n]); // "Very long string here"
    expect(Array.from(serialized.type.slice(33, 36))).toEqual([3n, 52n, 7n]); // "Another"
    expect(Array.from(serialized.type.slice(36, 39))).toEqual([3n, 59n, 17n]); // "Different lengths"
    expect(Array.from(serialized.type.slice(39, 42))).toEqual([3n, 76n, 4n]); // "Test"
    expect(Array.from(serialized.type.slice(42, 45))).toEqual([3n, 80n, 21n]); // "Variable string sizes"

    const decodedData = new TextDecoder().decode(serialized.data);
    expect(decodedData).toBe(
      'ShortLonger stringMedium lengthVery long string hereAnotherDifferent lengthsTestVariable string sizes'
    );
  });

  it('should serialize a table', async () => {
    const table = {
      type: {
        columnNames: ['T1', 'T2'],
        columnTypes: [
          {
            kind: 'string',
          },
          {
            kind: 'string',
          },
        ],
        delegatesIndexTo: 'exprRef_block_0_del',
        indexName: 'exprRef_block_0_ind',
        kind: 'table',
      } as SerializedType,
      value: [
        async function* () {
          yield 'Short';
          yield 'Longer string';
        },
        async function* () {
          yield 'Medium length';
          yield 'Very long string here';
        },
      ],
    };

    const serialized = await serializeResult(table);
    expect(chunk(Array.from(serialized.type), 3)).toEqual([
      [6n, 1n, 2n], // table
      [3n, 0n, 19n], // indexName
      [3n, 19n, 19n], // delegatesIndexTo
      [3n, 38n, 2n], // T1
      [3n, 40n, 2n], // T2
      [4n, 7n, 2n], // column
      [4n, 9n, 2n], // column
      [3n, 42n, 5n], // T1
      [3n, 47n, 13n], // T1
      [3n, 60n, 13n], // T2
      [3n, 73n, 21n], // T2
    ]);
    expect(new TextDecoder().decode(serialized.data)).toEqual(
      'exprRef_block_0_ind' +
        'exprRef_block_0_del' +
        'T1' +
        'T2' +
        'ShortLonger stringMedium lengthVery long string here'
    );
  });

  it('should serialize a materialized column of strings', async () => {
    const column = await serializeResult({
      type: {
        kind: 'materialized-column',
        indexedBy: 'number',
        cellType: { kind: 'string' },
      },
      value: ['Hello', 'there', 'world', '!'],
    });

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 1n, 4n], // column
        ...[3n, 0n, 5n], // Hello
        ...[3n, 5n, 5n], // there
        ...[3n, 10n, 5n], // world
        ...[3n, 15n, 1n], // !
      ]),
      data: new TextEncoder().encode('Hellothereworld!'),
    });
  });

  it('should serialize a materialized table', async () => {
    const table = {
      type: {
        columnNames: ['T1', 'T2'],
        columnTypes: [
          {
            kind: 'string',
          },
          {
            kind: 'string',
          },
        ],
        delegatesIndexTo: 'exprRef_block_0_del',
        indexName: 'exprRef_block_0_ind',
        kind: 'materialized-table',
      } as SerializedType,
      value: [
        ['Short', 'Longer string'],
        ['Medium length', 'Very long string here'],
      ],
    };

    const serialized = await serializeResult(table);
    expect(chunk(Array.from(serialized.type), 3)).toEqual([
      [6n, 1n, 2n], // table
      [3n, 0n, 19n], // indexName
      [3n, 19n, 19n], // delegatesIndexTo
      [3n, 38n, 2n], // T1
      [3n, 40n, 2n], // T2
      [4n, 7n, 2n], // column
      [4n, 9n, 2n], // column
      [3n, 42n, 5n], // T1
      [3n, 47n, 13n], // T1
      [3n, 60n, 13n], // T2
      [3n, 73n, 21n], // T2
    ]);
    expect(new TextDecoder().decode(serialized.data)).toEqual(
      'exprRef_block_0_ind' +
        'exprRef_block_0_del' +
        'T1' +
        'T2' +
        'ShortLonger stringMedium lengthVery long string here'
    );
  });

  it('should serialize a range containing bigints', async () => {
    const range = await serializeResult({
      type: { kind: 'range', rangeOf: { kind: 'number' } },
      value: [2n, 8n],
    });

    expect(range).toEqual({
      type: new BigUint64Array([7n, 0n, 32n]),
      data: new Uint8Array(new BigInt64Array([2n, 1n, 8n, 1n]).buffer),
    });
  });

  it('should serialize a range containing DeciNumbers', async () => {
    const range = await serializeResult({
      type: { kind: 'range', rangeOf: { kind: 'number' } },
      value: [
        new DeciNumber({ n: 2n, d: 1n, s: 1n }),
        new DeciNumber({ n: 8n, d: 1n, s: 1n }),
      ],
    });

    expect(range).toEqual({
      type: new BigUint64Array([7n, 0n, 32n]),
      data: new Uint8Array(new BigInt64Array([2n, 1n, 8n, 1n]).buffer),
    });
  });

  it('should serialize a row', async () => {
    const row = await serializeResult({
      type: {
        kind: 'row',
        rowIndexName: 'rowIndexName',
        rowCellTypes: [{ kind: 'string' }, { kind: 'number' }],
        rowCellNames: ['String', 'Number'],
      },
      value: ['Hello there', new DeciNumber({ n: 1n, d: 3n, s: 1n })],
    });
    const rowIndexNameData = new TextEncoder().encode('rowIndexName');
    const cell1NameData = new TextEncoder().encode('String');
    const cell1Data = new TextEncoder().encode('Hello there');
    const cell2NameData = new TextEncoder().encode('Number');
    const cell2Data = new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 6]);
    expect(chunk(row.type, 3)).toEqual([
      [8n, 1n, 2n], // row
      [3n, 0n, 12n], // rowIndexName
      [3n, 12n, 6n], // String
      [3n, 18n, 11n], // Hello there
      [3n, 29n, 6n], // Number
      [11n, 35n, 10n], // 1/3
    ]);
    expect(row.data).toEqual(
      new Uint8Array([
        ...rowIndexNameData,
        ...cell1NameData,
        ...cell1Data,
        ...cell2NameData,
        ...cell2Data,
      ])
    );
  });

  it('should serialize a type error', async () => {
    const result = await serializeResult({
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message: 'Some error message',
        },
        errorLocation: {
          start: { line: 1, column: 1, char: 1 },
          end: { line: 2, column: 2, char: 2 },
        },
      },
      value: null,
    });

    expect(result).toEqual({
      type: new BigUint64Array([9n, 0n, 0n]),
      data: new Uint8Array(),
    });
  });

  it('should serialize pending', async () => {
    const result = await serializeResult({
      type: {
        kind: 'pending',
      },
      value: null,
    });

    expect(result).toEqual({
      type: new BigUint64Array([10n, 0n, 0n]),
      data: new Uint8Array(0),
    });
  });
});

describe('deserializeResult', () => {
  it('should deserialize boolean true', () => {
    const serializedTrue = {
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([1]),
    };

    const result = deserializeResult(serializedTrue);
    expect(result).toEqual({
      type: { kind: 'boolean' },
      value: true,
    });
  });

  it('should deserialize boolean false', () => {
    const serializedFalse = {
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([0]),
    };

    const result = deserializeResult(serializedFalse);
    expect(result).toEqual({
      type: { kind: 'boolean' },
      value: false,
    });
  });

  it('should deserialize positive fractions', () => {
    const serializedOneThird = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 3n]).buffer),
    };

    const result = deserializeResult(serializedOneThird);
    expect(result).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 3n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
      }
    `);
  });

  it('should deserialize negative fractions', () => {
    const serializedNegativeOneHalf = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 2n]).buffer),
    };

    const result = deserializeResult(serializedNegativeOneHalf);
    expect(result).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": -1n,
        },
      }
    `);
  });

  it('should deserialize infinity', () => {
    const serializedInfinity = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 0n]).buffer),
    };

    const result = deserializeResult(serializedInfinity);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({ infinite: true }),
    });
  });

  it('should deserialize negative infinity', () => {
    const serializedNegativeInfinity = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 0n]).buffer),
    };

    const result = deserializeResult(serializedNegativeInfinity);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({ s: -1n, infinite: true }),
    });
  });

  it('should deserialize positive fractions', () => {
    const serializedOneThird = {
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 6]),
    };

    const result = deserializeResult(serializedOneThird);
    expect(result).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 3n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
      }
    `);
  });

  it('should deserialize negative fractions', () => {
    const serializedNegativeOneHalf = {
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 1, 0, 0, 0, 1, 4]),
    };

    const result = deserializeResult(serializedNegativeOneHalf);
    expect(result).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": -1n,
        },
      }
    `);
  });

  it('should deserialize infinity', () => {
    const serializedInfinity = {
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 2, 0, 0, 0, 1, 0]),
    };

    const result = deserializeResult(serializedInfinity);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({ infinite: true }),
    });
  });

  it('should deserialize negative infinity', () => {
    const serializedNegativeInfinity = {
      type: new BigUint64Array([11n, 0n, 10n]),
      data: new Uint8Array([0, 0, 0, 1, 1, 0, 0, 0, 1, 0]),
    };

    const result = deserializeResult(serializedNegativeInfinity);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({ s: -1n, infinite: true }),
    });
  });

  it('should deserialize a really big number', () => {
    const serializedResult = {
      type: new BigUint64Array([11n, 0n, 707n]),
      data: new Uint8Array([
        0, 0, 1, 93, 170, 221, 214, 242, 152, 151, 204, 140, 237, 137, 230, 182,
        221, 133, 203, 181, 154, 151, 228, 135, 187, 210, 235, 162, 252, 245,
        235, 223, 222, 255, 172, 224, 236, 193, 164, 218, 242, 153, 253, 157,
        207, 152, 185, 248, 179, 200, 155, 218, 229, 150, 142, 151, 192, 228,
        190, 213, 254, 245, 234, 199, 195, 132, 202, 245, 255, 247, 217, 149,
        133, 137, 208, 154, 168, 220, 173, 143, 200, 241, 237, 230, 139, 159,
        198, 192, 235, 174, 220, 231, 232, 167, 142, 215, 171, 235, 200, 216,
        147, 220, 164, 254, 247, 229, 156, 132, 169, 194, 206, 254, 216, 140,
        128, 167, 187, 158, 180, 146, 182, 162, 232, 176, 159, 248, 151, 187,
        183, 206, 223, 203, 135, 183, 170, 138, 171, 143, 184, 150, 159, 232,
        165, 197, 244, 134, 231, 222, 244, 251, 164, 154, 201, 190, 176, 169,
        205, 209, 233, 180, 232, 184, 140, 230, 192, 207, 251, 212, 162, 211,
        215, 223, 252, 230, 178, 179, 252, 215, 141, 200, 255, 155, 149, 146,
        129, 234, 245, 212, 168, 245, 203, 170, 226, 201, 204, 188, 207, 182,
        162, 166, 132, 134, 157, 203, 210, 251, 185, 231, 181, 235, 183, 189,
        207, 180, 147, 152, 158, 194, 251, 195, 203, 155, 179, 201, 227, 221,
        178, 200, 149, 161, 145, 236, 196, 206, 234, 186, 199, 216, 209, 241,
        225, 221, 252, 176, 225, 141, 194, 200, 205, 174, 191, 254, 129, 191,
        145, 166, 169, 224, 164, 168, 193, 151, 242, 201, 197, 171, 168, 233,
        146, 180, 228, 153, 224, 176, 180, 128, 233, 242, 193, 202, 175, 197,
        227, 186, 230, 130, 154, 185, 231, 218, 160, 211, 173, 159, 240, 198,
        179, 209, 229, 168, 200, 247, 199, 234, 216, 188, 138, 253, 141, 222,
        128, 204, 213, 244, 229, 183, 204, 250, 253, 143, 215, 195, 228, 164,
        252, 182, 162, 177, 221, 192, 205, 206, 179, 165, 199, 233, 202, 192,
        176, 230, 231, 234, 182, 252, 200, 221, 218, 153, 143, 192, 140, 222,
        115, 0, 0, 1, 94, 230, 152, 234, 244, 142, 235, 249, 228, 132, 157, 199,
        215, 250, 211, 221, 164, 230, 144, 240, 231, 183, 143, 224, 207, 230,
        187, 178, 199, 183, 227, 211, 196, 155, 162, 179, 244, 164, 210, 161,
        198, 178, 223, 220, 254, 221, 242, 237, 168, 217, 220, 164, 199, 130,
        185, 239, 215, 164, 186, 144, 208, 165, 253, 252, 149, 185, 250, 143,
        168, 228, 177, 197, 152, 146, 220, 185, 129, 156, 177, 151, 175, 130,
        168, 223, 213, 244, 163, 135, 140, 135, 188, 173, 231, 179, 216, 242,
        196, 192, 163, 186, 247, 190, 128, 147, 234, 194, 213, 237, 179, 186,
        140, 136, 227, 129, 183, 220, 202, 242, 222, 255, 237, 192, 198, 232,
        152, 232, 231, 193, 220, 214, 201, 208, 232, 129, 152, 191, 201, 190,
        221, 241, 223, 170, 243, 219, 175, 161, 166, 248, 160, 136, 236, 152,
        247, 226, 234, 220, 147, 219, 166, 178, 132, 190, 145, 145, 246, 165,
        221, 130, 134, 158, 165, 150, 168, 211, 139, 239, 155, 164, 173, 221,
        160, 163, 187, 179, 220, 175, 189, 227, 230, 151, 187, 194, 235, 131,
        138, 172, 195, 254, 175, 182, 128, 162, 137, 130, 184, 185, 173, 251,
        181, 219, 188, 217, 217, 167, 158, 156, 158, 159, 220, 130, 201, 223,
        215, 240, 209, 169, 157, 138, 229, 147, 205, 239, 153, 247, 181, 161,
        199, 242, 137, 254, 194, 184, 234, 139, 133, 236, 160, 198, 141, 144,
        188, 188, 144, 159, 192, 255, 237, 148, 249, 226, 170, 128, 228, 221,
        143, 188, 146, 180, 158, 243, 133, 191, 140, 161, 190, 205, 204, 152,
        252, 129, 163, 210, 162, 228, 182, 143, 232, 177, 187, 235, 189, 176,
        172, 200, 129, 177, 246, 163, 162, 181, 234, 232, 205, 162, 179, 139,
        158, 203, 198, 239, 160, 236, 141, 214, 209, 231, 143, 165, 207, 252,
        184, 247, 136, 148, 210, 210, 190, 130, 136, 192, 134, 226, 146, 210,
        129, 214, 134, 204, 235, 160, 212, 182, 220, 198, 162, 243, 181, 180,
        130, 234, 2,
      ]),
    };
    const result = deserializeResult(serializedResult);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({
        n: 1189242266311298097986843979979816113623218530233116691614040514185247022195204198844876946793466766585567122298245572035602893621548531436948744330144832666119212097765405084496547968754459777242608939559827078370950263955706569157083419454002858062607403313379631011615034719463198885425053041533214276391294462878131935095911843534875187464576281961384589513841015342209735295593913297743190460395256449946622801655683395632954250335746706067480413944004242291424530217131889736651046664964054688638890098197338088365806846439851589037623048762666183525318766710116134286078596383357206224471031968005664344925563908503787189022850264597092446163614487870622937450201279974025663717864690129860114283018454698869499915778776199002005n,
        d: 5002009916778775199949688964548103824110689210964687173665204799721020547392260787844163616442907954620582209817873058093655294434665008691301744226027533836958706824316110176678135253816662678403267309851589346486085638808337918900988368864504694666401566379881317120354241922424004493140847606076475330524592365933865561082266499446525930640913477923193955925379022435101483159854831691826754647815784353481195905391318782644921936724123351403505245888913649174305161101369733133047062608582004549143807519656075593620590738707289559398062427779544578697456944805045677902129116662384410334478496341358451263982065302755428922217655856676643976496784488914025912207425814150404161966113320358123263116189799793486897908921136622429811n,
        s: 1n,
      }),
    });
  });

  it('should deserialize a string', () => {
    const serializedString = {
      type: new BigUint64Array([3n, 0n, 13n]),
      data: new TextEncoder().encode('Hello, world!'),
    };

    const result = deserializeResult(serializedString);
    expect(result).toEqual({
      type: { kind: 'string' },
      value: 'Hello, world!',
    });
  });

  function createSerializedResult(
    type: bigint[],
    data: number[]
  ): SerializedResult {
    return {
      type: new BigUint64Array(type),
      data: new Uint8Array(data),
    };
  }

  it('should deserialize a date with a value', () => {
    const data = new Uint8Array(9);
    data.set([4], 0);
    data.set(new Uint8Array(new BigInt64Array([1704067200000n]).buffer), 1);

    const serializedDate = {
      type: new BigUint64Array([5n, 0n, 9n]),
      data,
    };

    const result = deserializeResult(serializedDate);
    expect(result).toEqual({
      type: { kind: 'date', date: 'day' },
      value: 1704067200000n,
    });
  });

  it('should deserialize a date with no value', () => {
    const serializedDate = {
      type: new BigUint64Array([5n, 0n, 1n]),
      data: new Uint8Array([4]),
    };

    const result = deserializeResult(serializedDate);
    expect(result).toEqual({
      type: { kind: 'date', date: 'day' },
      value: undefined,
    });
  });

  it('should deserialize uncompressed column of booleans', async () => {
    const serialized = createSerializedResult(
      [
        ...[4n, 1n, 4n], // column
        ...[0n, 0n, 1n], // boolean
        ...[0n, 1n, 1n], // boolean
        ...[0n, 2n, 1n], // boolean
        ...[0n, 3n, 1n], // boolean
      ],
      [1, 0, 1, 0]
    );

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toEqual([true, false, true, false]);
  });

  it('should deserialize uncompressed column of fractions', async () => {
    const serialized: SerializedResult = {
      type: new BigUint64Array([
        ...[4n, 1n, 3n],
        ...[1n, 0n, 16n],
        ...[1n, 16n, 16n],
        ...[1n, 32n, 16n],
      ]),
      data: new Uint8Array(new BigInt64Array([1n, 2n, 3n, 4n, 5n, 6n]).buffer),
    };

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
        DeciNumber {
          "d": 4n,
          "infinite": false,
          "n": 3n,
          "s": 1n,
        },
        DeciNumber {
          "d": 6n,
          "infinite": false,
          "n": 5n,
          "s": 1n,
        },
      ]
    `);
  });

  it('should deserialize uncompressed column of strings', async () => {
    const serialized = createSerializedResult(
      [...[4n, 1n, 3n], ...[3n, 0n, 5n], ...[3n, 5n, 5n], ...[3n, 10n, 4n]],
      [72, 101, 108, 108, 111, 87, 111, 114, 108, 100, 84, 101, 115, 116]
    );

    const result = deserializeResult(serialized) as Result.Result<'column'>;
    expect(result.type.kind).toEqual('column');
    expect(result.type.cellType).toEqual({ kind: 'string' });

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toEqual(['Hello', 'World', 'Test']);
  });

  it.skip('should deserialize compressed column of booleans', async () => {
    const serialized = createSerializedResult(
      [4n, 0n, 3n, 9223372036854775808n, 3n, 1n],
      [1, 0, 1]
    );

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toEqual([true, false, true]);
  });

  it.skip('should deserialize compressed column of fractions', async () => {
    const serialized: SerializedResult = {
      type: new BigUint64Array([4n, 0n, 48n, 9223372036854775809n, 3n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 2n, 3n, 4n, 5n, 6n]).buffer),
    };

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
        DeciNumber {
          "d": 4n,
          "infinite": false,
          "n": 3n,
          "s": 1n,
        },
        DeciNumber {
          "d": 6n,
          "infinite": false,
          "n": 5n,
          "s": 1n,
        },
      ]
    `);
  });

  it('should deserialize nested columns (uncompressed)', async () => {
    const serialized = createSerializedResult(
      [
        ...[4n, 1n, 2n], // col
        ...[4n, 3n, 2n], // subcol
        ...[4n, 5n, 2n], // subcol
        ...[0n, 0n, 1n], // bool
        ...[0n, 1n, 1n], // bool
        ...[0n, 2n, 1n], // bool
        ...[0n, 3n, 1n], // bool
      ],
      [1, 0, 0, 1]
    );

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toHaveLength(2);
    expect(values[0]).toBeInstanceOf(Function); // AsyncGenerator
    expect(values[1]).toBeInstanceOf(Function); // AsyncGenerator

    const subColumn1 = values[0] as () => AsyncGenerator<Result.OneResult>;
    const subColumn2 = values[1] as () => AsyncGenerator<Result.OneResult>;

    const subValues1 = [];
    for await (const value of subColumn1()) {
      subValues1.push(value);
    }
    expect(subValues1).toEqual([true, false]);

    const subValues2 = [];
    for await (const value of subColumn2()) {
      subValues2.push(value);
    }
    expect(subValues2).toEqual([false, true]);
  });

  it.skip('should deserialize nested columns (compressed)', async () => {
    const serialized = createSerializedResult(
      [4n, 0n, 4n, 9223372036854775812n, 2n, 2n, 9223372036854775808n, 2n, 1n],
      [1, 0, 0, 1]
    );

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<Result.OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toHaveLength(2);
    expect(values[0]).toBeInstanceOf(Function); // AsyncGenerator
    expect(values[1]).toBeInstanceOf(Function); // AsyncGenerator

    const subColumn1 = values[0] as () => AsyncGenerator<Result.OneResult>;
    const subColumn2 = values[1] as () => AsyncGenerator<Result.OneResult>;

    const subValues1 = [];
    for await (const value of subColumn1()) {
      subValues1.push(value);
    }
    expect(subValues1).toEqual([true, false]);

    const subValues2 = [];
    for await (const value of subColumn2()) {
      subValues2.push(value);
    }
    expect(subValues2).toEqual([false, true]);
  });

  it('should deserialize a column of columns of strings', async () => {
    const serialized: SerializedResult = {
      type: new BigUint64Array([
        ...[4n, 1n, 2n], // outer column
        ...[4n, 3n, 2n], // first inner column
        ...[4n, 5n, 2n], // second inner column
        ...[3n, 0n, 5n], // Hello
        ...[3n, 5n, 6n], // World!
        ...[3n, 11n, 4n], // Deci
        ...[3n, 15n, 3n], // Pad
      ]),
      data: new TextEncoder().encode('HelloWorld!DeciPad'),
    };

    const result = deserializeResult(serialized);
    expect(result.type.kind).toBe('column');

    const outerColumnData =
      result.value as () => AsyncGenerator<Result.OneResult>;
    const outerValues = [];
    for await (const innerColumn of outerColumnData()) {
      expect(innerColumn).toBeInstanceOf(Function); // AsyncGenerator

      const innerColumnData =
        innerColumn as () => AsyncGenerator<Result.OneResult>;
      const innerValues = [];
      for await (const value of innerColumnData()) {
        innerValues.push(value);
      }
      outerValues.push(innerValues);
    }

    expect(outerValues).toEqual([
      ['Hello', 'World!'],
      ['Deci', 'Pad'],
    ]);
  });

  it('should deserialize a date that has a value', () => {
    const data = new Uint8Array(9);
    data.set([4], 0);
    data.set(new Uint8Array(new BigInt64Array([1704067200000n]).buffer), 1);

    const serializedDate: SerializedResult = {
      type: new BigUint64Array([5n, 0n, 9n]),
      data,
    };

    const result = deserializeResult(serializedDate);
    expect(result).toEqual({
      type: { kind: 'date', date: 'day' },
      value: 1704067200000n,
    });
  });

  it('should deserialize a date that has no value', () => {
    const serializedDate: SerializedResult = {
      type: new BigUint64Array([5n, 0n, 1n]),
      data: new Uint8Array([4]),
    };

    const result = deserializeResult(serializedDate);
    expect(result).toEqual({
      type: { kind: 'date', date: 'day' },
      value: undefined,
    });
  });

  it('should deserialize a range', () => {
    const serializedRange: SerializedResult = {
      type: new BigUint64Array([7n, 0n, 32n]),
      data: new Uint8Array(new BigInt64Array([2n, 1n, 8n, 1n]).buffer),
    };

    const result = deserializeResult(serializedRange);
    expect(result).toEqual({
      type: {
        kind: 'range',
        rangeOf: { kind: 'number' },
      },
      value: [new DeciNumber(2n), new DeciNumber(8n)],
    });
  });

  it('should deserialize a table', () => {
    const serializedTable: SerializedResult = {
      type: new BigUint64Array([
        ...[6n, 1n, 2n], // table
        ...[3n, 0n, 19n], // indexName
        ...[3n, 19n, 19n], // delegatesIndexTo
        ...[3n, 38n, 2n], // T1
        ...[3n, 40n, 2n], // T2
        ...[4n, 7n, 2n], // column
        ...[4n, 9n, 2n], // column
        ...[3n, 42n, 5n], // T1
        ...[3n, 47n, 13n], // T1
        ...[3n, 60n, 13n], // T2
        ...[3n, 73n, 21n], // T2
      ]),
      data: new TextEncoder().encode(
        'exprRef_block_0_ind' +
          'exprRef_block_0_del' +
          'T1' +
          'T2' +
          'ShortLonger stringMedium lengthVery long string here'
      ),
    };

    const result = deserializeResult(serializedTable) as Result.Result<'table'>;
    expect(result.type.kind).toBe('table');
    expect(result.type.columnNames).toEqual(['T1', 'T2']);
    expect(result.type.columnTypes).toEqual([
      { kind: 'string' },
      { kind: 'string' },
    ]);
    expect(result.type.delegatesIndexTo).toEqual('exprRef_block_0_del');
    expect(result.type.indexName).toEqual('exprRef_block_0_ind');

    expect(result.value).toHaveLength(2);
    expect(result.value[0]).toBeInstanceOf(Function); // AsyncGenerator
    expect(result.value[1]).toBeInstanceOf(Function); // AsyncGenerator
  });

  it('should deserialize a row', () => {
    const rowIndexNameData = new TextEncoder().encode('rowIndexName');
    const cell1NameData = new TextEncoder().encode('String');
    const cell1Data = new TextEncoder().encode('Hello there');
    const cell2NameData = new TextEncoder().encode('Number');
    const cell2Data = new Uint8Array(new BigInt64Array([1n, 3n]).buffer);

    const serializedRow: SerializedResult = {
      type: new BigUint64Array([
        ...[8n, 1n, 2n], // row
        ...[3n, 0n, 12n], // rowIndexName
        ...[3n, 12n, 6n], // String
        ...[3n, 18n, 11n], // Hello there
        ...[3n, 29n, 6n], // Number
        ...[1n, 35n, 16n], // 1/3
      ]),
      data: new Uint8Array([
        ...rowIndexNameData,
        ...cell1NameData,
        ...cell1Data,
        ...cell2NameData,
        ...cell2Data,
      ]),
    };

    const result = deserializeResult(serializedRow);

    expect(result).toEqual({
      type: {
        kind: 'row',
        rowIndexName: 'rowIndexName',
        rowCellTypes: [{ kind: 'string' }, { kind: 'number' }],
        rowCellNames: ['String', 'Number'],
      },
      value: ['Hello there', new DeciNumber({ n: 1n, d: 3n, s: 1n })],
    });
  });

  it('should deserialize a type error', () => {
    const serializedTypeError: SerializedResult = {
      type: new BigUint64Array([9n, 0n, 0n]),
      data: new Uint8Array(),
    };

    const result = deserializeResult(serializedTypeError);

    expect(result).toEqual({
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message: 'Error message lost in ABI translation.',
        },
      },
      value: undefined,
    });
  });

  it('should deserialize a pending result', () => {
    const serializedPending: SerializedResult = {
      type: new BigUint64Array([10n, 0n, 0n]),
      data: new Uint8Array(0),
    };

    const result = deserializeResult(serializedPending);
    expect(result).toEqual({
      type: { kind: 'pending' },
      value: undefined,
    });
  });
});
