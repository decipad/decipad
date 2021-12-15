import { AST } from '@decipad/language';
import { inferFunctionCall, makeContext } from '../../infer';
import { Column, fromJS } from '../../interpreter/Value';
import { build as t } from '../../type';
import { U } from '../../utils';
import { tableGroupingOperators as operators } from './table-grouping-operators';

describe('table splitting and grouping operators', () => {
  it('splitby column', async () => {
    const groupByColumnType = await t.column(t.number(), 3, undefined, 1);
    const tableType = await t.table({
      length: 3,
      columnNames: ['initial_index', 'other_column'],
      columnTypes: [await t.column(t.string(), 3), groupByColumnType],
    });

    expect(
      await operators.splitby.functorNoAutomap?.([tableType, groupByColumnType])
    ).toMatchObject({
      columnNames: ['other_column', 'values'],
      errorCause: null,
      tableLength: 'unknown',
    });

    const groupByColumn = Column.fromValues(
      [1, 4, 1, 3, 2, 2, 4, 5].map(fromJS)
    );
    const initialIndexColumn = Column.fromValues(
      ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(fromJS)
    );
    const table = Column.fromNamedValues(
      [initialIndexColumn, groupByColumn],
      ['initial_index', 'other_column']
    );
    const result = await operators.splitby.fnValuesNoAutomap?.([
      table,
      groupByColumn,
    ]);
    expect(result?.getData()).toMatchInlineSnapshot(`
      Array [
        Array [
          Fraction(1),
          Fraction(2),
          Fraction(3),
          Fraction(4),
          Fraction(5),
        ],
        Array [
          Array [
            Array [
              "a",
              "c",
            ],
          ],
          Array [
            Array [
              "e",
              "f",
            ],
          ],
          Array [
            Array [
              "d",
            ],
          ],
          Array [
            Array [
              "b",
              "g",
            ],
          ],
          Array [
            Array [
              "h",
            ],
          ],
        ],
      ]
      `);
  });

  it('groupby', async () => {
    const tableType = await t.table({
      length: 8,
      columnNames: ['col1', 'col2', 'col3'],
      columnTypes: [
        t.number(U('unit1')),
        t.number(U('unit2')),
        t.number(U('unit3')),
      ],
    });
    const groupByColumnType = await t.column(
      t.number(U('unit1')),
      3,
      undefined,
      0
    );
    const outputColumnType = await t.column(
      t.number(U('unit2')),
      3,
      undefined,
      1
    );
    const functionAST: AST.FunctionDefinition = {
      type: 'function-definition',
      args: [
        { type: 'funcdef', args: ['mysum'] },
        {
          type: 'argument-names',
          args: [
            { type: 'def', args: ['a'] },
            { type: 'def', args: ['b'] },
          ],
        },
        {
          type: 'block',
          id: 'id',
          args: [
            {
              type: 'function-call',
              args: [
                {
                  type: 'funcref',
                  args: ['+'],
                },
                {
                  type: 'argument-list',
                  args: [
                    { type: 'ref', args: ['a'] },
                    { type: 'ref', args: ['b'] },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };
    const ctx = makeContext();
    ctx.stack.push();
    const functor = () => t.number();
    const aggregationFunctionType = t.funktion(functor);
    const argumentTypes = [
      tableType,
      groupByColumnType,
      outputColumnType,
      aggregationFunctionType,
    ];
    await inferFunctionCall(ctx, functionAST, argumentTypes);

    expect(
      await operators.groupby.functorNoAutomap!(argumentTypes)
    ).toMatchObject({
      columnNames: ['col1', 'col2', 'rest'],
      columnTypes: [
        t.number(U('unit1')),
        t.number(U('unit2')),
        tableType.withColumnSize('unknown'),
      ],
      errorCause: null,
      tableLength: 'unknown',
    });

    // const groupByColumn = Column.fromValues(
    //   [1, 4, 1, 3, 2, 2, 4, 5].map(fromJS)
    // );
    // const outputColumn = Column.fromValues(
    //   ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(fromJS)
    // );
    // const aggregationFunction = FunctionValue.fromASTAndRealm(
    //   functionAST,
    //   new Realm(ctx)
    // );
    // const result = await operators.splitby.fnValuesNoAutomap?.([
    //   groupByColumn,
    //   outputColumn,
    //   aggregationFunction,
    // ]);
    // expect(result?.getData()).toMatchInlineSnapshot();
  });
});
