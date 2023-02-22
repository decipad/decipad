import { AST, parseBlockOrThrow } from '..';
import { inferBlock, inferStatement, makeContext } from '../infer';
import {
  astSnapshotSerializer,
  objectToMap,
  typeSnapshotSerializer,
} from '../testUtils';
import { build as t } from '../type';
import { c, col, l, n, prop, r, table } from '../utils';
import { coerceTableColumnTypeIndices } from './dimensionCoersion';
import { inferTable, inferTableColumnInternal } from './inference';

expect.addSnapshotSerializer(typeSnapshotSerializer);
expect.addSnapshotSerializer(astSnapshotSerializer);

const nilCtx = makeContext({
  initialGlobalScope: new Map([['SomeCol', t.column(t.number(), 2)]]),
});

nilCtx.stack.setNamespaced(
  ['SomeExistingTable', 'Col'],
  t.column(t.number(), 1234, 'SomeExistingTable'),
  'global'
);

it('puts column types in ether', async () => {
  const col1 = n('table-column', n('coldef', 'ColA'), col(1, 2));
  const col2 = n('table-column', n('coldef', 'ColA'), col(3, 4));
  const tbl = n('table', n('tabledef', 'tbl'), col1, col2);

  const ctx = makeContext();
  await inferStatement(ctx, tbl);
  expect(ctx.nodeTypes.has(col1)).toBe(true);
  expect(ctx.nodeTypes.has(col2)).toBe(true);
});

it('allows empty tables', async () => {
  expect(await inferTable(nilCtx, table('TableName', {}))).toMatchObject({
    indexName: 'TableName',
    columnNames: [],
    columnTypes: [],
  });
});

it('forbids tables inside functions', async () => {
  await nilCtx.stack.withPushCall(async () => {
    const tbl = table('TableName', {
      Calculated: n('ref', 'SomeCol'),
    });
    expect(
      (await inferTable(nilCtx, tbl)).errorCause?.spec
    ).toMatchInlineSnapshot(
      `ErrSpec:forbidden-inside-function("forbiddenThing" => "table")`
    );
  });
});

describe('table with formulae', () => {
  let ctx = makeContext();
  beforeEach(() => {
    ctx = makeContext();
    ctx.stack.setNamespaced(
      ['Table1', 'OtherColumn'],
      t.column(t.number(), 'unknown', 'Table1'),
      'global'
    );
  });
  const testComputed = async (expression: AST.Expression) =>
    coerceTableColumnTypeIndices(
      await inferTableColumnInternal(
        ctx,
        objectToMap({ OtherColumn: t.number() }),
        expression,
        'Table1'
      ),
      'Table1'
    );

  it('can run a formula', async () => {
    expect(await testComputed(l('a string'))).toEqual(t.string());
    expect(await testComputed(l(1))).toEqual(t.number());
    expect(await testComputed(col('one', 'two'))).toEqual(t.string());
  });

  it('can run a formula with previous', async () => {
    expect(await testComputed(c('previous', l('hello')))).toEqual(t.string());
  });

  it('can use another column', async () => {
    expect(await testComputed(c('+', r('OtherColumn'), l(1)))).toEqual(
      t.number()
    );
    expect(
      await testComputed(c('+', prop('Table1', 'OtherColumn'), l(1)))
    ).toEqual(t.number());
  });

  it('propagates errors', async () => {
    expect(
      (await testComputed(c('+', r('seconds'), r('meters')))).errorCause
    ).not.toBeNull();
  });
});

it('annotates the AST', async () => {
  const tbl = parseBlockOrThrow(`
    Table1 = { ColZero = [1, 2, 3] }
    Table1.Col1 = [1, 2, 3]
    Table1.Col2 = Col1 + 1
    Table1.Col3 = Table1.Col1 + 1
    Table1.Col4 = Table1.Col2 + previous(0)
    Table1.Col5 = Col2 + previous(0)
    Table1
  `);
  const ctx = makeContext();
  const type = await inferBlock(tbl, ctx);

  expect(type).toMatchInlineSnapshot(
    `table<ColZero = number, Col1 = number, Col2 = number, Col3 = number, Col4 = number, Col5 = number>`
  );
  expect(ctx.nodeTypes).toMatchInlineSnapshot(`
    Map {
      1 => number,
      2 => number,
      3 => number,
      (column 1 2 3) => column<number>,
      (table-column (coldef ColZero) (column 1 2 3)) => column<number, indexed by Table1>,
      (table Table1
      ColZero (column 1 2 3)) => table<ColZero = number>,
      1 => number,
      2 => number,
      3 => number,
      (column 1 2 3) => column<number>,
      (table-column-assign (tablepartialdef Table1) (coldef Col1) (column 1 2 3)) => column<number, indexed by Table1>,
      (ref Col1) => column<number, indexed by Table1>,
      1 => number,
      (+ (ref Col1) 1) => column<number, indexed by Table1>,
      (table-column-assign (tablepartialdef Table1) (coldef Col2) (+ (ref Col1) 1)) => column<number, indexed by Table1>,
      (ref Table1) => table<ColZero = number, Col1 = number, Col2 = number>,
      (prop (ref Table1).Col1) => column<number, indexed by Table1>,
      1 => number,
      (+ (prop (ref Table1).Col1) 1) => column<number, indexed by Table1>,
      (table-column-assign (tablepartialdef Table1) (coldef Col3) (+ (prop (ref Table1).Col1) 1)) => column<number, indexed by Table1>,
      (ref Table1) => table<ColZero = number, Col1 = number, Col2 = number, Col3 = number>,
      (prop (ref Table1).Col2) => column<number, indexed by Table1>,
      0 => number,
      (previous 0) => column<number, indexed by Table1>,
      (+ (prop (ref Table1).Col2) (previous 0)) => column<number, indexed by Table1>,
      (table-column-assign (tablepartialdef Table1) (coldef Col4) (+ (prop (ref Table1).Col2) (previous 0))) => column<number, indexed by Table1>,
      (ref Col2) => column<number, indexed by Table1>,
      0 => number,
      (previous 0) => column<number, indexed by Table1>,
      (+ (ref Col2) (previous 0)) => column<number, indexed by Table1>,
      (table-column-assign (tablepartialdef Table1) (coldef Col5) (+ (ref Col2) (previous 0))) => column<number, indexed by Table1>,
      (ref Table1) => table<ColZero = number, Col1 = number, Col2 = number, Col3 = number, Col4 = number, Col5 = number>,
    }
  `);
});
