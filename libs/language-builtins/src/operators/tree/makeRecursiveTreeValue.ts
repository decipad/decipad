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
import { getAggregationDef } from './getAggregationDef';
import { getAggregationNameFromFunctionBody } from './getAggregationNameFromFunctionBody';

export const makeRecursiveTreeValue = async (
  fullTable: Value.Table,
  root: Result.OneResult,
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

  const childrenSlices = await pSeries(
    slicesMap.map(([start, end]) => async () => ({
      root: (await firstSortedColumn.atIndex(start)) ?? Value.UnknownValue,
      childColumns: restSortedColumns.map((column) =>
        Value.Column.fromGenerator(() => column.values(start, end + 1))
      ),
      originalCardinality: end - start + 1,
    }))
  );

  const childrenColumnNames = table.columnNames.slice(1);
  const children = await pSeries(
    childrenSlices.map(
      ({ root, childColumns, originalCardinality }) =>
        async () =>
          makeRecursiveTreeValue(
            fullTable,
            await root.getData(),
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

  const aggDefs = getAggregationDef(
    fullTable,
    table.columnNames[0],
    aggregations
  );

  const aggregationName = getAggregationNameFromFunctionBody(
    ctx,
    aggDefs?.body
  );

  return Value.Tree.from(
    root,
    children,
    await pSeries(
      table.columnNames.map(
        (columnName, columnIndex) =>
          async (): Promise<{
            name: string;
            aggregation: Result.OneResult | undefined;
            aggregationName: string | undefined;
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
            aggregationName,
          })
      )
    ),
    originalCardinality
  );
};
