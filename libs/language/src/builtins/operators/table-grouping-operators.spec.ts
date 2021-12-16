import { AST, Type } from '@decipad/language';
import { inferFunctionCall, makeContext } from '../../infer';
import { Realm } from '../../interpreter';
import { Column, fromJS, FunctionValue } from '../../interpreter/Value';
import { build as t } from '../../type';
import { U } from '../../utils';
import { tableGroupingOperators as operators } from './table-grouping-operators';

describe('splitby column', () => {
  it('infers', async () => {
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
  });

  it('calls', async () => {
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
});

describe('groupby', () => {
  const ctx = makeContext(); // context is shared between infer and call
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

  const outputColumnType = t.column(t.number(U('unit2')), 3, undefined, 1);

  it('infers', async () => {
    const tableType = await t.table({
      length: 8,
      columnNames: ['col1', 'col2', 'col3'],
      columnTypes: [
        t.number(U('unit1')),
        t.number(U('unit2')),
        t.number(U('unit3')),
      ],
    });
    const groupByColumnType = t.column(t.number(U('unit1')), 3, undefined, 0);

    const functor = (arg1: Type, arg2: Type) =>
      Type.combine(
        arg1.isScalar('number'),
        arg2.isScalar('number').sameUnitsAs(arg1)
      );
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
        t.table({
          length: 'unknown',
          columnNames: ['col3'],
          columnTypes: [t.number(U('unit3'))],
        }),
      ],
      errorCause: null,
      tableLength: 'unknown',
    });
  });

  it('calls', async () => {
    const groupByColumn = Column.fromValues(
      [1, 3, 1, 3, 2, 2, 1, 2].map(fromJS)
    );
    const outputColumn = Column.fromValues(
      [10, 20, 30, 40, 50, 60, 70, 80].map(fromJS)
    );
    const otherColumn = Column.fromValues(
      ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(fromJS)
    );

    const table = Column.fromValues([groupByColumn, outputColumn, otherColumn]);

    // populate the realm
    const realm = new Realm(ctx);
    realm.functions.set(functionAST.args[0].args[0], functionAST);

    const aggregationFunction = FunctionValue.fromASTAndRealm(
      functionAST,
      realm
    );
    const argsType = outputColumnType.reduced();
    const argTypes = [argsType, argsType];
    const retType = t.number(U('unit2'));
    const result = await operators.groupby.fnValuesNoAutomap?.(
      [table, groupByColumn, outputColumn, aggregationFunction],
      argTypes,
      retType
    );
    console.log(result?.getData());
    expect(result?.getData()).toMatchInlineSnapshot();
  });
});
