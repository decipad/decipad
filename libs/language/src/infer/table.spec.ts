import { makeContext } from '.';
import { AST } from '..';
import { table, col, n, c, l, block, r } from '../utils';
import { build as t } from '../type';
import { objectToMap } from '../testUtils';
import { evaluateTableFormula, findTableSize } from './table';

const nilCtx = makeContext({
  inAssignment: 'TableName',
  initialGlobalScope: new Map([
    ['SomeCol', t.column(t.number(), 2)],
    [
      'SomeExistingTable',
      t.table({
        indexName: 'SomeExistingTable',
        length: 1234,
        columnNames: ['Col'],
        columnTypes: [t.column(t.number(), 1234, 'SomeExistingTable')],
      }),
    ],
  ]),
});

it('finds the correct table size, provided by a clear columnar value', async () => {
  expect(
    await findTableSize(
      nilCtx,
      table({
        Col: col(1, 2, 3),
      })
    )
  ).toEqual(['TableName', 3]);
});

it('finds the size of a table by inferring', async () => {
  const tbl = table({
    Calculated: n('ref', 'SomeCol'),
  });
  expect(await findTableSize(nilCtx, tbl)).toEqual(['TableName', 2]);
});

it('finds the size of a table that only has a single number in it', async () => {
  const tbl = table({ Num: l(1) });
  expect(await findTableSize(nilCtx, tbl)).toEqual(['TableName', 1]);
});

it('returns zero for an empty table', async () => {
  const tbl = table({});
  expect(await findTableSize(nilCtx, tbl)).toEqual(['TableName', 0]);
});

it('finds the size of a table that only uses previous', async () => {
  const tbl = table({
    Prev: c('+', c('previous', l(0)), l(1)),
  });
  expect(await findTableSize(nilCtx, tbl)).toEqual(['TableName', 1]);
});

it('gets the table size from a spread', async () => {
  const tbl = n(
    'table',
    n('table-column', n('coldef', 'Num'), l(1)),
    n('table-spread', n('ref', 'SomeExistingTable'))
  );
  expect(await findTableSize(nilCtx, tbl)).toEqual(['SomeExistingTable', 1234]);
});

describe('table with formulae', () => {
  const testFormula = (expression: AST.Expression) =>
    evaluateTableFormula(
      makeContext(),
      objectToMap({ OtherColumn: t.column(t.number(), 3) }),
      n(
        'table-formula',
        n('coldef', 'Formula'),
        n('argument-names', n('def', 'currentRow')),
        block(expression)
      ),
      3
    );

  it('can run a formula', async () => {
    expect(await testFormula(l('a string'))).toEqual(t.column(t.string(), 3));
    expect(await testFormula(col('one', 'two'))).toEqual(
      t.column(t.column(t.string(), 2), 3)
    );
  });

  it('can run a formula with previous', async () => {
    expect(await testFormula(c('previous', l('hello')))).toEqual(
      t.column(t.string(), 3)
    );
  });

  it('can use another column', async () => {
    expect(
      await testFormula(
        c('+', n('property-access', r('currentRow'), 'OtherColumn'), l(1))
      )
    ).toEqual(t.column(t.number(), 3));
  });

  it('propagates errors', async () => {
    expect(
      (await testFormula(n('property-access', r('currentRow'), 'MissingRow')))
        .errorCause
    ).not.toBeNull();

    expect(
      (
        await testFormula(
          n('property-access', r('wrongVariableForRow'), 'OtherColumn')
        )
      ).errorCause
    ).not.toBeNull();
  });

  it('makes sure there is only one argument', async () => {
    expect(
      (
        await evaluateTableFormula(
          makeContext(),
          objectToMap({ OtherColumn: t.column(t.number(), 3) }),
          n(
            'table-formula',
            n('coldef', 'Formula'),
            n(
              'argument-names',
              n('def', 'currentRow'),
              n('def', 'another'),
              n('def', 'tooMany')
            ),
            block(l('will not return'))
          ),
          3
        )
      ).errorCause
    ).toMatchInlineSnapshot(`
      InferError {
        "spec": ErrSpec:too-many-parameters("expectedParameters" => 1, "gotParameters" => 3),
      }
    `);
  });
});
