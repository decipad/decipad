import produce from 'immer';
import { getDefined } from '@decipad/utils';
import { BuiltinSpec } from '../interfaces';
import { Type } from '../../type';
import { Column } from '../../interpreter/Value';
import { getInstanceof } from '../../utils';

export const tableGroupingOperators: { [fname: string]: BuiltinSpec } = {
  splitby: {
    argCount: 2,
    functorNoAutomap: ([table, column]) =>
      Type.combine(
        table.isTableOrRow(),
        column.isColumn().withColumnSize(table.tableLength),
        table.withMinimumColumnCount(1),
        () =>
          produce(table, (t) => {
            const columnIndex = table.columnTypes?.indexOf(column) || -1;
            const columnName = table.columnNames?.[columnIndex] || 'index';
            t.tableLength = 'unknown';
            t.columnNames = [columnName, 'values'];
            t.columnTypes = [
              getDefined(table.columnTypes?.[columnIndex]),
              table,
            ];
          })
      ),
    fnValuesNoAutomap: ([_table, _byColumn]) => {
      const table = getInstanceof(_table, Column);
      const byColumn = getInstanceof(_byColumn, Column);

      const sortMap = byColumn.sortMap();
      const sortedColumn = byColumn.applyMap(sortMap);
      const slices = sortedColumn.contiguousSlices();
      const slicedTables = slices.map(([sliceStartIndex, sliceEndIndex]) => {
        return table
          .applyMapToEach(sortMap)
          .sliceEach(sliceStartIndex, sliceEndIndex);
      });
      const uniqueIndexes = slices.map(([uniqueIndex]) => uniqueIndex);
      const uniqueSortedColumn = sortedColumn.applyMap(uniqueIndexes);
      const columnsForNewTable = [
        uniqueSortedColumn,
        Column.fromValues(slicedTables),
      ];
      return Column.fromValues(columnsForNewTable);
    },
  },
};
