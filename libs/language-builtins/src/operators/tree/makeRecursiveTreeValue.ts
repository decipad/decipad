import pSeries from 'p-series';
// eslint-disable-next-line no-restricted-imports
import {
  Result,
  Type,
  Value,
  buildType,
  compare,
} from '@decipad/language-types';
import { sortMap, contiguousSlices } from '@decipad/column';
import { BuiltinContextUtils } from '../../types';
import { maybeAggregateColumn } from './maybeAggregateColumn';
import { getDefined } from '@decipad/utils';

export const makeRecursiveTreeValue = async (
  fullTable: Value.Table,
  root: Result.OneResult,
  rootAggregation: Result.OneResult | undefined,
  originalCardinality: number,
  table: Value.Table,
  tableType: Type,
  aggregations: Type | undefined,
  ctx: BuiltinContextUtils
): Promise<Value.Tree> => {
  const [firstColumn] = table.columns;
  if (!firstColumn) {
    return Value.Tree.empty(root);
  }
  const firstColumnSortMap = await sortMap(firstColumn, compare);
  const sortedColumns = await pSeries(
    table.columns.map(
      (column) => () =>
        Value.MappedColumn.fromColumnValueAndMap(column, firstColumnSortMap)
    )
  );
  const [firstSortedColumn, ...restSortedColumns] = sortedColumns;
  const slicesMap = await contiguousSlices(firstSortedColumn, compare);
  const firstColumnType = getDefined(tableType.columnTypes)[0];
  const firstColumnName = getDefined(tableType.columnNames)[0];

  const childrenSlices = await pSeries(
    slicesMap.map(([start, end]) => async () => {
      const slicedFirstColumn = Value.Column.fromGenerator(() =>
        firstColumn.values(start, end + 1)
      );
      return {
        root: (await firstSortedColumn.atIndex(start)) ?? Value.UnknownValue,
        rootAggregation: await maybeAggregateColumn(
          ctx,
          fullTable,
          firstColumnName,
          slicedFirstColumn,
          firstColumnType,
          aggregations
        ),
        childColumns: restSortedColumns.map((column) =>
          Value.Column.fromGenerator(() => column.values(start, end + 1))
        ),
        originalCardinality: end - start + 1,
      };
    })
  );

  const childrenColumnNames = table.columnNames.slice(1);
  const children = await pSeries(
    childrenSlices.map(
      ({ root, childColumns, originalCardinality, rootAggregation }) =>
        async () =>
          makeRecursiveTreeValue(
            fullTable,
            await root.getData(),
            await rootAggregation?.getData(),
            originalCardinality,
            Value.Table.fromNamedColumns(childColumns, childrenColumnNames),
            buildType.table({
              indexName: tableType.indexName,
              columnNames: childrenColumnNames,
              columnTypes: getDefined(tableType.columnTypes).slice(1),
            }),
            aggregations,
            ctx
          )
    )
  );

  return Value.Tree.from(
    root,
    rootAggregation,
    children,
    await pSeries(
      table.columnNames.map(
        (columnName, columnIndex) =>
          async (): Promise<{
            name: string;
            aggregation: Result.OneResult | undefined;
          }> => ({
            name: columnName,
            aggregation: await (
              await maybeAggregateColumn(
                ctx,
                fullTable,
                columnName,
                sortedColumns[columnIndex],
                tableType?.columnTypes?.[columnIndex],
                aggregations
              )
            )?.getData(),
          })
      )
    ),
    originalCardinality
  );
};
