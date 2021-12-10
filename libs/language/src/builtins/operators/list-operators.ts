import { getDefined } from '@decipad/utils';
import { dequal } from 'dequal';
import produce from 'immer';
import { Value, Column, fromJS } from '../../interpreter/Value';
import { Type, build as t } from '../../type';
import { BuiltinSpec } from '../interfaces';
import { getInstanceof, zip } from '../../utils';
import { approximateSubsetSumIndices } from '../table';

export const listOperators: Record<string, BuiltinSpec> = {
  len: {
    argCount: 1,
    noAutoconvert: true,
    fnValuesNoAutomap: (a: Value[]) => {
      const v = a[0];
      if (v instanceof Column) {
        return fromJS(v.rowCount);
      }
      return fromJS(1);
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
        aElements.reduce<number>(
          (count, elem) => (elem.valueOf() ? count + 1 : count),
          0
        )
      );
    },
    functorNoAutomap: ([a]) =>
      Type.combine(a.reducedOrSelf().isScalar('boolean'), t.number()),
  },
  stepgrowth: {
    argCount: 1,
    argCardinalities: [2],
    fn: (a: number[]) =>
      a.map((item, index) => {
        const previous = a[index - 1] ?? 0;
        return item - previous;
      }),
    functor: ([a]) =>
      Type.combine(a.isColumn().reduced().isScalar('number'), a),
  },
  grow: {
    argCount: 3,
    argCardinalities: [1, 1, 2],
    fn: (initial: number, growthRate: number, { length }: unknown[]) =>
      Array.from({ length }, (_, i) => {
        const growth = (1 + growthRate) ** i;
        return initial * growth;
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
    fn: (twoDee: number[][]) =>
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
  approximatesubsetsum: {
    argCount: 3,
    fnValues: (upperBound, table, columnName) => {
      const tableColumn = getInstanceof(table, Column);
      const valueNames = getDefined(tableColumn.valueNames);
      const columnIndex = valueNames.indexOf(columnName.getData() as string);
      if (columnIndex < 0) {
        throw new Error(`Column ${columnName} does not exist`);
      }

      const indices = approximateSubsetSumIndices(
        upperBound.getData() as number,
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
};
