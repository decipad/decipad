import { unzip, zip } from 'lodash';
import { ColumnLikeValue, Table, Type, isTableValue } from '@decipad/language';
import produce from 'immer';

export const sortValue = (type: Type, value: Table): [Type, Table] => {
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

  console.log('columnTypes', columnTypes);
  const sorted = zip(value.columns, columnNames, columnTypes).sort(
    ([, , type1], [, , type2]) =>
      (type1?.atParentIndex ?? 0) - (type2?.atParentIndex ?? 0)
  );
  const [columns, newColumnNames, newColumnTypes] = unzip(sorted);

  const tableType = produce(type, (t) => {
    t.columnNames = newColumnNames as string[];
    t.columnTypes = newColumnTypes as Type[];
  });

  return [
    tableType,
    Table.fromNamedColumns(
      columns as ColumnLikeValue[],
      newColumnNames as string[]
    ),
  ];
};
