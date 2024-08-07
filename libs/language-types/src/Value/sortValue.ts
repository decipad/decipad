import type { Type } from '../Type';
import { getTableValue, isTableValue, Table } from './Table';
import zip from 'lodash.zip';
import unzip from 'lodash.unzip';
import { produce } from '@decipad/utils';
import { type TableValue } from './TableValue';
import type { Value } from '@decipad/language-interfaces';

const sortTableByType = (table: TableValue, type: Type): TableValue => {
  const sorted = zip(table.columnNames, table.columns).sort(
    ([name1], [name2]) =>
      (type.columnNames?.indexOf(name1 as string) ?? 0) -
      (type.columnNames?.indexOf(name2 as string) ?? 0)
  );
  const [columnNames, columnValues] = unzip(sorted);
  return Table.fromNamedColumns(
    columnValues as Value.ColumnLikeValue[],
    columnNames as string[]
  );
};

const sortNamesAndTypes = (namesAndTypes: NamesAndTypes): NamesAndTypes =>
  namesAndTypes.sort(
    ([, type1], [, type2]) =>
      (type1?.atParentIndex ?? 0) - (type2?.atParentIndex ?? 0)
  );

type NamesAndTypes = Array<
  [string | undefined, Type | undefined, Value.ColumnLikeValue | undefined]
>;

export const sortValue = <V extends Value.Value>(
  type: Type,
  value: V
): [Type, V] => {
  // Checking that declaration is a table
  const { columnNames, columnTypes } = type;
  if (
    !isTableValue(value) ||
    !columnNames ||
    columnNames.length === 0 ||
    !columnTypes ||
    columnTypes.length === 0
  ) {
    return [type, value];
  }

  const a = getTableValue(value);
  const tableValue = sortTableByType(a, type);

  const namesAndTypes: NamesAndTypes = zip(columnNames, columnTypes).map(
    ([name, type]) => {
      const index = name != null ? tableValue.columnNames.indexOf(name) : -1;
      return [name, type, tableValue.columns[index]];
    }
  );

  const [newColumnNames, newColumnTypes, columns] = unzip(
    sortNamesAndTypes(namesAndTypes)
  );

  const columnType = produce(type, (t) => {
    t.columnNames = newColumnNames as string[];
    t.columnTypes = newColumnTypes as Type[];
  });

  return [
    columnType,
    Table.fromNamedColumns(
      columns as Value.ColumnLikeValue[],
      newColumnNames as string[]
    ) as unknown as V,
  ];
};
