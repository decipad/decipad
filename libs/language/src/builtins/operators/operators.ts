import { Type, build as t } from '../../type';
import { getDefined, getInstanceof } from '../../utils';
import { fromJS, Date, Column, StringValue } from '../../interpreter/Value';
import { RuntimeError } from '../../interpreter/RuntimeError';
import { overloadBuiltin } from '../overloadBuiltin';
import { BuiltinSpec } from '../interfaces';
import { mathOperators } from './math-operators';
import { comparisonOperators } from './comparison-operators';
import { booleanOperators } from './boolean-operators';
import { listOperators } from './list-operators';
import { reducerOperators } from './reducer-operators';
import { dateOperators } from './date-operators';

export const operators: { [fname: string]: BuiltinSpec } = {
  ...mathOperators,
  ...comparisonOperators,
  ...booleanOperators,
  ...listOperators,
  ...reducerOperators,
  ...dateOperators,

  if: {
    argCount: 3,
    fn: (a, b, c) => (a ? b : c),
    functor: ([a, b, c]) => Type.combine(a.isScalar('boolean'), c.sameAs(b)),
  },

  lookup: {
    argCount: 2,
    functor: ([table, index]) =>
      Type.combine(
        table.isTable(),
        (t) => getDefined(getDefined(t).columnTypes?.[0]?.isScalar('string')),
        index.isScalar('string'),
        () =>
          t.row(
            getDefined(table.columnTypes, `no column types in ${table}`),
            getDefined(table.columnNames, `no column names in ${table}`)
          )
      ),
    fnValues: (table, needle) => {
      table = getInstanceof(table, Column);
      const needleString = getInstanceof(needle, StringValue).getData();
      const firstColumn = getInstanceof(table.values[0], Column);

      const rowIndex = firstColumn.values.findIndex(
        (value) => value.getData() === needleString
      );

      if (rowIndex === -1) {
        throw new RuntimeError(`Could not find row by index "${needleString}"`);
      }

      return Column.fromNamedValues(
        Array.from(
          table.values,
          (column) => (column as Column).values[rowIndex]
        ),
        table.valueNames as string[]
      );
    },
  },
  // Range stuff
  contains: overloadBuiltin('contains', 2, [
    {
      argTypes: ['number', 'number'],
      fnValues: (a, b) => {
        const [aStart, aEnd] = a.getData() as number[];
        const bNumber = b.getData() as number;
        return fromJS(bNumber >= aStart && bNumber <= aEnd);
      },
      functor: ([a, b]): Type =>
        Type.combine(
          a.isRange(),
          b.isScalar('number').noUnitsOrSameUnitsAs(a.getRangeOf()),
          t.boolean()
        ),
    },
    {
      argTypes: ['date', 'date'],
      fnValues: (a, b) => {
        const aVal = getInstanceof(a, Date);
        const bVal = getInstanceof(b, Date);
        return fromJS(
          aVal.getData() <= bVal.getData() && aVal.getEnd() >= bVal.getEnd()
        );
      },
      functor: ([a, b]) => Type.combine(a.isDate(), b.isDate(), t.boolean()),
    },
  ]),
};
