import { Value, buildType, compare } from '@decipad/language-types';
import { getDefined, getInstanceof } from '@decipad/utils';
import { BuiltinSpec } from '../interfaces';
import { sortMap, contiguousSlices } from '@decipad/column';

const makeTreeValue = async (value: Value.Value): Promise<Value.Value> => {
  const table = getInstanceof(value, Value.Table);
  const [firstColumn, ...restColumns] = table.columns;
  if (!firstColumn) {
    return Value.Tree.empty();
  }
  const firstColumnSortMap = await sortMap(firstColumn, compare);
  const sortedFirstColumn = Value.MappedColumn.fromColumnValueAndMap(
    firstColumn,
    firstColumnSortMap
  );
  const slicesMap = await contiguousSlices(sortedFirstColumn, compare);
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
  fnValuesNoAutomap: async ([table]) => makeTreeValue(table),
  explanation: 'make a sorted and aggregated tree out of a table.',
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};
