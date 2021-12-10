import { getDefined } from '@decipad/utils';
import { getInstanceof } from '../../utils';
import { Column, StringValue } from '../../interpreter/Value';
import { RuntimeError } from '../../interpreter/RuntimeError';
import { BuiltinSpec } from '../interfaces';
import { Type, build as t } from '../../type';

export const tableOperators: { [fname: string]: BuiltinSpec } = {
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
};
