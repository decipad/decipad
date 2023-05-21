import { unzip, zip } from 'lodash';
import produce from 'immer';
import { ColumnLikeValue, Table, Value, isTableValue } from '../value';
import { Type } from '../type';

export const sortValue = <V extends Value>(type: Type, value: V): [Type, V] => {
  // Checking that declaration is a table
  const { columnNames, columnTypes } = type;
  if (
    !columnNames ||
    columnNames.length === 0 ||
    !columnTypes ||
    columnTypes.length === 0 ||
    !isTableValue(value)
  ) {
    return [type, value];
  }

  const sorted = zip(value.columns, columnNames, columnTypes).sort(
    ([, , type1], [, , type2]) =>
      (type1?.atParentIndex ?? 0) - (type2?.atParentIndex ?? 0)
  );
  const [columns, newColumnNames, newColumnTypes] = unzip(sorted);

  const columnType = produce(type, (t) => {
    t.columnNames = newColumnNames as string[];
    t.columnTypes = newColumnTypes as Type[];
  });

  console.log('language sortValue columnTypes sorted', newColumnTypes);
  return [
    columnType,
    Table.fromNamedColumns(
      columns as ColumnLikeValue[],
      newColumnNames as string[]
    ) as unknown as V,
  ];
};
