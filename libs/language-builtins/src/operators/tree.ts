// eslint-disable-next-line no-restricted-imports
import {
  Result,
  Type,
  Unknown,
  Value,
  buildType,
  compare,
} from '@decipad/language-types';
import { getDefined, getInstanceof } from '@decipad/utils';
import { FullBuiltinSpec } from '../interfaces';
import { sortMap, contiguousSlices } from '@decipad/column';
import { UnknownValue } from 'libs/language-types/src/Value';
import { BuiltinContextUtils } from '../types';

const maybeAggregate = async (
  ctx: BuiltinContextUtils,
  columnValue: Value.ColumnLikeValue,
  columnType?: Type,
  aggregationDirective?: AggregationDirective
): Promise<Value.Value | undefined> => {
  if (!aggregationDirective || !columnType) {
    return;
  }
  return ctx.callBuiltin(
    ctx,
    aggregationDirective.operator,
    [columnValue],
    [buildType.column(columnType, columnType.indexedBy)],
    buildType.column(columnType, columnType.indexedBy)
  );
};

const makeRealTreeValue = async (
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
  const sortedColumns = await Promise.all(
    table.columns.map((column) =>
      Value.MappedColumn.fromColumnValueAndMap(column, firstColumnSortMap)
    )
  );
  const [firstSortedColumn, ...restSortedColumns] = sortedColumns;
  const slicesMap = await contiguousSlices(firstSortedColumn, compare);

  const childrenSlices = await Promise.all(
    slicesMap.map(async ([start, end]) => ({
      root: (await firstSortedColumn.atIndex(start)) ?? UnknownValue,
      childColumns: restSortedColumns.map((column) =>
        Value.Column.fromGenerator(() => column.values(start, end + 1))
      ),
      originalCardinality: end - start + 1,
    }))
  );

  const childrenColumnNames = table.columnNames.slice(1);
  const children = await Promise.all(
    childrenSlices.map(async ({ root, childColumns, originalCardinality }) =>
      makeRealTreeValue(
        await root.getData(),
        originalCardinality,
        Value.Table.fromNamedColumns(childColumns, childrenColumnNames),
        tableType,
        aggregations,
        ctx
      )
    )
  );

  return Value.Tree.from(
    root,
    children,
    await Promise.all(
      table.columnNames.map(
        async (
          columnName,
          columnIndex
        ): Promise<{
          name: string;
          aggregation: Result.OneResult | undefined;
        }> => {
          return {
            name: columnName,
            aggregation: await (
              await maybeAggregate(
                ctx,
                sortedColumns[columnIndex],
                tableType?.columnTypes?.[columnIndex],
                aggregations.get(columnName)
              )
            )?.getData(),
          };
        }
      )
    ),
    originalCardinality
  );
};

const round = async (
  ctx: BuiltinContextUtils,
  table: Value.Table,
  roundings: Type
) =>
  Value.Table.fromNamedColumns(
    await Promise.all(
      table.columns.map(async (column, index) => {
        const preAggregationColumnIndex = getDefined(
          roundings.columnNames
        ).indexOf(table.columnNames[index]);
        if (preAggregationColumnIndex >= 0) {
          const columnCellType = getDefined(roundings.columnTypes)[
            preAggregationColumnIndex
          ];

          return ctx.callValue(
            getDefined(columnCellType.functionBody),
            getDefined(columnCellType.functionArgNames),
            [column]
          );
        }
        return column;
      })
    ),
    table.columnNames
  );

const makeTreeValue = async (
  ctx: BuiltinContextUtils,
  root: Result.OneResult,
  _table: Value.Table,
  tableType: Type,
  roundings?: Type,
  aggregations?: Type
): Promise<Value.Tree> => {
  const table = roundings ? await round(ctx, _table, roundings) : _table;
  return makeRealTreeValue(root, 1, table, tableType, aggregations, ctx);
};

export const tree: FullBuiltinSpec = {
  argCount: [1, 2, 3],
  functorNoAutomap: async ([table, _roundings, _aggregations], _, utils) =>
    (await table.isTable()).mapType(async (table) => {
      let columnTypes = getDefined(table.columnTypes);
      const columnNames = getDefined(table.columnNames);

      if (_roundings) {
        const roundings = await _roundings.isTable();
        if (roundings.errorCause) {
          return roundings;
        }
        columnTypes = await Promise.all(
          columnTypes.map(async (type, index) => {
            const columnName = columnNames[index];
            const columnIndex = getDefined(roundings.columnNames).indexOf(
              columnName
            );
            if (columnIndex < 0) {
              return type;
            }
            const columnCellType = await getDefined(roundings.columnTypes)[
              columnIndex
            ].isFunction();
            if (columnCellType.errorCause) {
              return columnCellType;
            }
            const returnType = await utils.callFunctor(
              getDefined(columnCellType.functionBody),
              getDefined(columnCellType.functionArgNames),
              [buildType.column(type, type.indexedBy)]
            );
            return returnType.cellType ?? returnType;
          })
        );
      }

      const aggregations = await _aggregations.isTable();
      if (aggregations.errorCause) {
        return aggregations;
      }

      return buildType.tree({
        columnTypes,
        columnNames,
      });
    }),
  fnValuesNoAutomap: async (
    [table],
    [tableType, roundings, aggregations],
    ctx
  ) =>
    makeTreeValue(
      ctx,
      Unknown,
      getInstanceof(table, Value.Table),
      tableType,
      roundings,
      aggregations
    ),
  explanation: 'make a sorted and aggregated tree out of a table.',
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};
