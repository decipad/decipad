// eslint-disable-next-line no-restricted-imports
import { Value, buildType, compare } from '@decipad/language-types';
import { getDefined, getInstanceof } from '@decipad/utils';
import { BuiltinSpec } from '../interfaces';
import { sortMap, contiguousSlices } from '@decipad/column';
import { UnknownValue } from 'libs/language-types/src/Value';

const makeTreeValue = async (
  root: Value.Value,
  table: Value.Table
): Promise<Value.Tree> => {
  const [firstColumn] = table.columns;
  if (!firstColumn) {
    return Value.Tree.empty(root);
  }
  const firstColumnSortMap = await sortMap(firstColumn, compare);
  const sortedColumns = await Promise.all(
    table.columns.map((column) =>
      Value.MappedColumn.fromColumnValueAndMap(column, firstColumnSortMap)
    )
  );
  const [firstSortedColumn, ...restSortedColumns] = sortedColumns;
  const slicesMap = await contiguousSlices(firstSortedColumn, compare);

  const children: Value.Tree[] = await Promise.all(
    slicesMap.map(async ([start, end]) => {
      const subRoot = (await firstSortedColumn.atIndex(start)) ?? UnknownValue;
      const subColumns = restSortedColumns.map((column) =>
        Value.Column.fromGenerator(() => column.values(start, end + 1))
      );
      return makeTreeValue(
        subRoot,
        Value.Table.fromNamedColumns(subColumns, table.columnNames.slice(1))
      );
    })
  );
  return Value.Tree.from(root, table.columnNames, children);
};

export const tree: BuiltinSpec = {
  argCount: 1,
  functorNoAutomap: async ([table]) =>
    (await table.isTable()).mapType(async (table) => {
      const columnTypes = getDefined(table.columnTypes);
      const columnNames = getDefined(table.columnNames);

      return buildType.tree({
        columnTypes,
        columnNames,
      });
    }),
  fnValuesNoAutomap: async ([table]) =>
    makeTreeValue(UnknownValue, getInstanceof(table, Value.Table)),
  explanation: 'make a sorted and aggregated tree out of a table.',
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};
