import { produce } from 'immer';
import { dequal } from 'dequal';
import Fraction from '@decipad/fraction';

import type { AST } from '../parser';
import { Type, build as t } from '../type';
import { getDefined, getInstanceof, zip } from '../utils';
import {
  Value,
  fromJS,
  Scalar,
  Date,
  Column,
  StringValue,
} from '../interpreter/Value';
import { RuntimeError } from '../interpreter/RuntimeError';

import { overloadBuiltin } from './overloadBuiltin';
import { BuiltinSpec } from './interfaces';
import { dateOverloads } from './dateOverloads';
import { approximateSubsetSumIndices } from './table';

const binopFunctor = ([a, b]: Type[]) =>
  Type.combine(a.isScalar('number'), b.sameAs(a));

const removeUnit = produce((t: Type) => {
  if (t.type === 'number') t.unit = null;
});

const exponentiationFunctor = ([a, b]: Type[], values?: AST.Expression[]) => {
  const bValue = getDefined(getDefined(values)[1]);
  if (
    a.unit &&
    a.unit.args.length > 0 &&
    (bValue.type !== 'literal' || bValue.args[0] !== 'number')
  ) {
    return t.impossible('exponent value must be a literal number');
  }
  return binopFunctor([a, removeUnit(b)]).mapType(
    produce((arg1) => {
      for (const unit of arg1.unit?.args ?? []) {
        unit.exp = BigInt(
          new Fraction(unit.exp || 1n)
            .mul(getDefined(bValue.args[1]).valueOf() as Fraction)
            .valueOf()
        );
      }
    })
  );
};

const dateCmpFunctor = ([left, right]: Type[]): Type =>
  Type.combine(left.isDate(), right.sameAs(left), t.boolean());

const cmpFunctor = ([left, right]: Type[]): Type =>
  Type.combine(left.isScalar('number'), right.sameAs(left), t.boolean());

const booleanBinopFunctor = ([left, right]: Type[]): Type =>
  Type.combine(
    left.isScalar('boolean'),
    right.isScalar('boolean'),
    t.boolean()
  );

export const builtins: { [fname: string]: BuiltinSpec } = {
  abs: {
    argCount: 1,
    noAutoconvert: true,
    fn: (n) => Math.abs(n as number),
    functor: ([n]) => n.isScalar('number'),
  },
  round: {
    argCount: 2,
    noAutoconvert: true,
    fn: (n, decimalPrecision) => n.round(decimalPrecision),
    functor: ([n, decimalPrecision]) =>
      Type.combine(decimalPrecision.isScalar('number'), n.isScalar('number')),
  },
  sqrt: {
    noAutoconvert: true,
    argCount: 1,
    fn: (n: Fraction) => {
      return getInstanceof(n, Fraction).pow(0.5);
    },
    functor: ([n]) => Type.combine(n.isScalar('number'), n.divideUnit(2)),
  },
  ln: {
    argCount: 1,
    noAutoconvert: true,
    fn: (n) => Math.log(n),
    functor: ([n]) => n.isScalar('number'),
  },
  '+': overloadBuiltin('+', 2, [
    {
      argTypes: ['number', 'number'],
      fnValues: (n1, n2) =>
        Scalar.fromValue(
          (n1.getData() as Fraction).add(n2.getData() as Fraction)
        ),
      functor: binopFunctor,
    },
    {
      argTypes: ['string', 'string'],
      fnValues: (n1, n2) =>
        Scalar.fromValue(String(n1.getData()) + String(n2.getData())),
      functor: ([a, b]) =>
        Type.combine(a.isScalar('string'), b.isScalar('string')),
    },
    ...dateOverloads['+'],
  ]),
  '-': overloadBuiltin('-', 2, [
    {
      argTypes: ['number', 'number'],
      fnValues: (a, b) =>
        Scalar.fromValue(
          (a.getData() as Fraction).sub(b.getData() as Fraction)
        ),
      functor: binopFunctor,
    },
    ...dateOverloads['-'],
  ]),
  'unary-': {
    argCount: 1,
    noAutoconvert: true,
    fn: (a: Fraction) => a.neg(),
    functor: ([n]) => n.isScalar('number'),
  },
  '*': {
    argCount: 2,
    fn: (a, b) => {
      if (!(a instanceof Fraction)) {
        throw new Error('a needs to be a fraction');
      }
      return a.mul(b);
    },
    functor: ([a, b]) =>
      Type.combine(
        a.isScalar('number'),
        b.isScalar('number'),
        a.multiplyUnit(b.unit)
      ),
  },
  '/': {
    argCount: 2,
    fn: (a, b) => {
      if (!(a instanceof Fraction)) {
        throw new Error('a needs to be a fraction');
      }
      return a.div(b);
    },
    functor: ([a, b]) =>
      Type.combine(
        a.isScalar('number'),
        b.isScalar('number'),
        a.divideUnit(b.unit)
      ),
  },
  '%': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.mod(b),
    functor: binopFunctor,
  },
  '**': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => {
      const result = a.pow(b);
      if (result == null) {
        const resultNumber = a.valueOf() ** b.valueOf();
        if (Number.isNaN(resultNumber)) {
          throw new TypeError(
            `**: result of applying ${b.toString()} is not rational`
          );
        }
        return new Fraction(resultNumber);
      }
      return result;
    },
    noAutoconvert: true,
    functor: exponentiationFunctor,
  },
  '^': {
    aliasFor: '**',
  },
  '<': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) < 0,
    functor: cmpFunctor,
  },
  '>': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) > 0,
    functor: cmpFunctor,
  },
  '<=': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) <= 0,
    functor: cmpFunctor,
  },
  '>=': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) >= 0,
    functor: cmpFunctor,
  },
  '==': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) === 0,
    functor: cmpFunctor,
  },
  '!=': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) !== 0,
    functor: cmpFunctor,
  },
  // Boolean ops
  '!': {
    argCount: 1,
    fn: (a) => !a,
    functor: ([a]) => a.isScalar('boolean'),
  },
  not: {
    aliasFor: '!',
  },
  '&&': {
    argCount: 2,
    fn: (a, b) => a && b,
    functor: booleanBinopFunctor,
  },
  and: {
    aliasFor: '&&',
  },
  '||': {
    argCount: 2,
    fn: (a, b) => a || b,
    functor: booleanBinopFunctor,
  },
  or: {
    aliasFor: '||',
  },
  if: {
    argCount: 3,
    fn: (a, b, c) => (a ? b : c),
    functor: ([a, b, c]) => Type.combine(a.isScalar('boolean'), c.sameAs(b)),
  },
  // List stuff
  len: {
    argCount: 1,
    noAutoconvert: true,
    fnValuesNoAutomap: (a: Value[]) => {
      const v = a[0];
      if (v instanceof Column) {
        return fromJS(new Fraction(v.rowCount));
      }
      return fromJS(new Fraction(1));
    },
    functorNoAutomap: () => t.number(),
  },
  cat: {
    argCount: 2,
    // TODO: make this a varargs function
    fnValuesNoAutomap: (args: Value[]) => {
      const [a, b] = args;
      const aData = a.getData();
      const aElements = Array.isArray(aData) ? aData : [aData];
      const bData = b.getData();
      const bElements = Array.isArray(bData) ? bData : [bData];
      return fromJS(aElements.concat(bElements));
    },
    functorNoAutomap: ([a, b]) =>
      Type.combine(a.reducedOrSelf().sameAs(b.reducedOrSelf())).mapType(() => {
        const resultColumnSize =
          a.columnSize === 'unknown' || b.columnSize === 'unknown'
            ? 'unknown'
            : (a.columnSize || 1) + (b.columnSize || 1);
        return t.column(a.reducedOrSelf(), resultColumnSize);
      }),
  },
  first: {
    argCount: 1,
    fnValuesNoAutomap: (args: Value[]) => {
      const [a] = args;
      const aData = a.getData();
      const aElements = Array.isArray(aData) ? aData : [aData];
      return fromJS(aElements[0]);
    },
    functorNoAutomap: ([a]) => Type.combine(a.reducedOrSelf()),
  },
  last: {
    argCount: 1,
    fnValuesNoAutomap: (args: Value[]) => {
      const [a] = args;
      const aData = a.getData();
      const aElements = Array.isArray(aData) ? aData : [aData];
      return fromJS(aElements[aElements.length - 1]);
    },
    functorNoAutomap: ([a]) => Type.combine(a.reducedOrSelf()),
  },
  countif: {
    argCount: 1,
    fnValuesNoAutomap: (args: Value[]) => {
      const [a] = args;
      const aData = a.getData();
      const aElements = Array.isArray(aData) ? aData : [aData];
      return fromJS(
        aElements.reduce<Fraction>(
          (count, elem) => (elem.valueOf() ? count.add(1) : count),
          new Fraction(0)
        )
      );
    },
    functorNoAutomap: ([a]) =>
      Type.combine(a.reducedOrSelf().isScalar('boolean'), t.number()),
  },
  stepgrowth: {
    argCount: 1,
    argCardinalities: [2],
    fn: (a: Fraction[]) =>
      a.map((item, index) => {
        const previous = a[index - 1] ?? 0;
        return item.sub(previous);
      }),
    functor: ([a]) =>
      Type.combine(a.isColumn().reduced().isScalar('number'), a),
  },
  grow: {
    argCount: 3,
    argCardinalities: [1, 1, 2],
    fn: (initial: Fraction, growthRate: Fraction, { length }: unknown[]) =>
      Array.from({ length }, (_, i) => {
        const growth = new Fraction(1).add(growthRate).pow(i);
        return initial.mul(growth);
      }),
    functor: ([initial, growthRate, period]) =>
      Type.combine(
        initial.isScalar('number'),
        growthRate.isScalar('number'),
        period.isColumn()
      ).mapType(() => t.column(t.number(), getDefined(period.columnSize))),
  },
  transpose: {
    argCount: 1,
    argCardinalities: [3],
    fn: (twoDee: Fraction[][]) =>
      Array.from({ length: twoDee[0].length }, (_, y) =>
        Array.from({ length: twoDee.length }, (_, x) =>
          getDefined(twoDee[x][y])
        )
      ),
    functor: ([twoDee]) =>
      Type.combine(
        twoDee.isColumn().reduced().isColumn().reduced().isScalar('number'),
        twoDee
      ).mapType((matrix) => {
        const horizontal = getDefined(matrix.columnSize);
        const vertical = getDefined(matrix.reduced().columnSize);

        return t.column(t.column(t.number(), horizontal), vertical);
      }),
  },
  // Table stuff
  approximateSubsetSum: {
    argCount: 3,
    fnValues: (upperBound, table, columnName) => {
      const tableColumn = getInstanceof(table, Column);
      const valueNames = getDefined(tableColumn.valueNames);
      const columnIndex = valueNames.indexOf(columnName.getData() as string);
      if (columnIndex < 0) {
        throw new Error(`Column ${columnName} does not exist`);
      }

      const indices = approximateSubsetSumIndices(
        (upperBound.getData() as Fraction).valueOf(),
        table.getData() as unknown[][],
        columnIndex
      );

      return Column.fromNamedValues(
        tableColumn.values.map((column) =>
          Column.fromValues(
            getInstanceof(column, Column).values.filter((_, i) =>
              indices.includes(i)
            )
          )
        ),
        getDefined(valueNames)
      );
    },
    functor: ([upperBound, table, columnName]) =>
      Type.combine(
        upperBound.isScalar('number'),
        table.isTable(),
        columnName.isScalar('string')
      ).mapType(() =>
        t.table({
          length: 'unknown',
          columnNames: getDefined(table.columnNames),
          columnTypes: getDefined(table.columnTypes),
        })
      ),
  },
  concatenate: {
    argCount: 2,
    fnValues: (tab1, tab2) => {
      const { values: columns1, valueNames } = getInstanceof(tab1, Column);
      const { values: columns2 } = getInstanceof(tab2, Column);

      return Column.fromNamedValues(
        zip(columns1 as Column[], columns2 as Column[]).map(([c1, c2]) =>
          Column.fromValues([...c1.values, ...c2.values])
        ),
        getDefined(valueNames)
      );
    },
    functor: ([tab1, tab2]) =>
      Type.combine(tab1.isTable(), tab2.isTable()).mapType(() => {
        if (
          !dequal(tab1.columnNames, tab2.columnNames) ||
          !dequal(tab1.columnTypes, tab2.columnTypes)
        ) {
          return t.impossible('Incompatible tables');
        } else {
          return produce(tab1, (tab1) => {
            if (
              typeof tab1.tableLength === 'number' &&
              typeof tab2.tableLength === 'number'
            ) {
              tab1.tableLength += tab2.tableLength;
            } else {
              tab1.tableLength = 'unknown';
            }
          });
        }
      }),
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
    fnValues: (_table, needle) => {
      const table = getInstanceof(_table, Column);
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
        const [aStart, aEnd] = a.getData() as Fraction[];
        const bNumber = b.getData() as Fraction;
        return fromJS(
          bNumber.compare(aStart) >= 0 && bNumber.compare(aEnd) <= 0
        );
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
  containsdate: {
    argCount: 2,
    fnValues: (range, date) => {
      const [rStart, rEnd] = range.getData() as Fraction[];
      const dateVal = getInstanceof(date, Date);
      return fromJS(
        rStart.compare(new Fraction(dateVal.getData())) <= 0 &&
          rEnd.compare(new Fraction(dateVal.getEnd())) >= 0
      );
    },
    functor: ([a, b]) =>
      Type.combine(a.getRangeOf().isDate(), b.isDate(), t.boolean()),
  },
  // Date stuff (TODO operator overloading)
  dateequals: {
    argCount: 2,
    fn: (date1, date2) => date1 === date2,
    functor: dateCmpFunctor,
  },
  dategte: {
    argCount: 2,
    fn: (date1, date2) => date1 >= date2,
    functor: dateCmpFunctor,
  },
  // Reduce funcs
  total: {
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    fn: (nums: Fraction[]) => nums.reduce((a, b) => a.add(b), new Fraction(0)),
    functor: ([nums]) => nums.reduced().isScalar('number'),
  },
  sum: {
    aliasFor: 'total',
  },
};
