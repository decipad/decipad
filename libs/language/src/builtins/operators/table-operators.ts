import { getDefined } from '@decipad/utils';
import produce from 'immer';
import { dequal } from 'dequal';
import { getInstanceof, zip } from '../../utils';
import { Column, StringValue } from '../../interpreter/Value';
import { RuntimeError } from '../../interpreter/RuntimeError';
import { BuiltinSpec } from '../interfaces';
import { Type, build as t } from '../../type';

export const tableOperators: { [fname: string]: BuiltinSpec } = {
  lookup: {
    argCount: 2,
    functorNoAutomap: ([table, cond]) =>
      Type.combine(
        table.isTable().withMinimumColumnCount(1),
        cond.isScalar('string').errorCause
          ? cond.isColumn().reduced().isScalar('boolean')
          : cond.isScalar('string'),
        cond.isScalar('string').errorCause
          ? cond.isColumn()
          : getDefined(table.columnTypes?.[0]?.isScalar('string')),
        () =>
          t.row(
            getDefined(table.columnTypes, `no column types in ${table}`),
            getDefined(table.columnNames, `no column names in ${table}`)
          )
      ),
    fnValuesNoAutomap: ([_table, needle]) => {
      const table = getInstanceof(_table, Column);
      let rowIndex: number;
      if (needle instanceof StringValue) {
        const needleString = getInstanceof(needle, StringValue).getData();
        const firstColumn = getInstanceof(table.values[0], Column);

        rowIndex = firstColumn.values.findIndex(
          (value) => value.getData() === needleString
        );
      } else if (needle instanceof Column) {
        rowIndex = needle.getData().findIndex(Boolean);
      } else {
        throw new RuntimeError("Don't know how to search using given value");
      }

      if (rowIndex === -1) {
        throw new RuntimeError(`Could not find a row with the given condition`);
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

  sortby: {
    argCount: 2,
    functorNoAutomap: ([table, column]) =>
      Type.combine(column.isColumn().withAtParentIndex(), table.isTable()),
    fnValuesNoAutomap: ([_table, _column]) => {
      const column = getInstanceof(_column, Column);
      const sortMap = column.sortMap();
      const table = getInstanceof(_table, Column);
      return table.applyMapToEach(sortMap);
    },
  },
};
