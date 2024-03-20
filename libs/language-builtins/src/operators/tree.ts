import pSeries from 'p-series';
import pReduce from 'p-reduce';
// eslint-disable-next-line no-restricted-imports
import {
  Result,
  Type,
  Unknown,
  Value,
  buildType,
  compare,
  materializeOneResult,
} from '@decipad/language-types';
import { getDefined, getInstanceof } from '@decipad/utils';
import { FullBuiltinSpec } from '../interfaces';
import { sortMap, contiguousSlices } from '@decipad/column';
import { UnknownValue } from 'libs/language-types/src/Value';
import { BuiltinContextUtils } from '../types';

const maybeAggregateColumn = async (
  ctx: BuiltinContextUtils,
  fullTable: Value.Table,
  columnName: string,
  columnValue: Value.ColumnLikeValue,
  columnType?: Type,
  aggregations?: Type
): Promise<Value.Value | undefined> => {
  if (!aggregations || !columnType) {
    return;
  }

  if (!columnType.cellType) {
    columnType = buildType.column(columnType);
  }

  const columnIndexInFullTable = fullTable.columnNames.findIndex(
    (name) => name === columnName
  );
  if (columnIndexInFullTable < 0) {
    return;
  }
  const fullColumnValue = getDefined(fullTable.columns[columnIndexInFullTable]);

  const aggregationColumnIndex = getDefined(aggregations.columnNames).indexOf(
    columnName
  );
  if (aggregationColumnIndex >= 0) {
    const columnCellType = getDefined(aggregations.columnTypes)[
      aggregationColumnIndex
    ];
    const body = getDefined(
      columnCellType.functionBody,
      'aggregation column should be of type function'
    );
    const argNames = ['columnValue', 'totalColumnValue'];
    const resultType = await ctx.callFunctor(body, argNames, [
      columnType,
      columnType,
    ]);
    if (resultType.errorCause) {
      throw resultType.errorCause;
    }
    return ctx.callValue(body, argNames, [columnValue, fullColumnValue]);
  }
  return undefined;
};

const makeRealTreeValue = async (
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
  const children = await pSeries(
    childrenSlices.map(
      ({ root, childColumns, originalCardinality }) =>
        async () =>
          makeRealTreeValue(
            fullTable,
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

const applyTableFunctions = async (
  ctx: BuiltinContextUtils,
  table: Value.Table,
  functions: Type
) =>
  Value.Table.fromNamedColumns(
    await Promise.all(
      table.columns.map(async (column, index) => {
        const functionColumnIndex = getDefined(
          functions.columnNames,
          'functions should be a table'
        ).indexOf(table.columnNames[index]);
        if (functionColumnIndex >= 0) {
          const columnCellType = getDefined(
            functions.columnTypes,
            'roundings should be a table'
          )[functionColumnIndex];

          return ctx.callValue(
            getDefined(
              columnCellType.functionBody,
              'function cell type should be a function'
            ),
            getDefined(
              columnCellType.functionArgNames,
              'function cell type should be a function'
            ),
            [column]
          );
        }
        return column;
      })
    ),
    table.columnNames
  );

const applyTableFilters = async (
  ctx: BuiltinContextUtils,
  table: Value.Table,
  functions: Type
): Promise<Value.Table> =>
  pReduce(
    table.columns,
    async (resultTable, column, index) => {
      const functionColumnIndex = getDefined(
        functions.columnNames,
        'functions should be a table'
      ).indexOf(table.columnNames[index]);
      if (functionColumnIndex >= 0) {
        const columnCellType = getDefined(
          functions.columnTypes,
          'roundings should be a table'
        )[functionColumnIndex];

        const filterResult = await ctx.callValue(
          getDefined(
            columnCellType.functionBody,
            'function cell type should be a function'
          ),
          getDefined(
            columnCellType.functionArgNames,
            'function cell type should be a function'
          ),
          [column]
        );

        if (!Value.isColumnLike(filterResult)) {
          throw new Error('Filter function should return a column');
        }

        const mapColumn = await materializeOneResult(filterResult.getData());
        if (!Array.isArray(mapColumn)) {
          throw new Error('Filter function should return a column');
        }

        return Value.Table.fromNamedColumns(
          await Promise.all(
            resultTable.columns.map(async (column) =>
              Value.FilteredColumn.fromColumnValueAndMap(
                column,
                mapColumn as boolean[]
              )
            )
          ),
          resultTable.columnNames
        );
      }
      return resultTable;
    },
    table
  );

const makeTreeValue = async (
  ctx: BuiltinContextUtils,
  root: Result.OneResult,
  _table: Value.Table,
  tableType: Type,
  filters: Type | undefined,
  roundings: Type | undefined,
  aggregations?: Type
): Promise<Value.Tree> => {
  let table = filters ? await applyTableFilters(ctx, _table, filters) : _table;
  table = roundings ? await applyTableFunctions(ctx, table, roundings) : table;
  return makeRealTreeValue(table, root, 1, table, tableType, aggregations, ctx);
};

export const tree: FullBuiltinSpec = {
  argCount: [1, 2, 3, 4],
  functorNoAutomap: async (
    [table, _filters, _roundings, _aggregations],
    _,
    utils
  ) => {
    console.log('functor table columns', table.columnNames);
    return (await table.isTable()).mapType(async (table) => {
      let columnTypes = getDefined(table.columnTypes);
      const columnNames = getDefined(table.columnNames);

      if (_filters) {
        const filters = await _filters.isTable();
        if (filters.errorCause) {
          return filters;
        }

        const filteredColumnTypes = await Promise.all(
          columnTypes.map(async (type, index) => {
            const columnName = columnNames[index];
            const columnIndex = getDefined(filters.columnNames).indexOf(
              columnName
            );
            if (columnIndex < 0) {
              return type;
            }
            const columnCellType = await getDefined(filters.columnTypes)[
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

        if (filteredColumnTypes.some((t) => t?.errorCause)) {
          return getDefined(filteredColumnTypes.find((t) => t?.errorCause));
        }
      }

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
    });
  },
  fnValuesNoAutomap: async (
    [_table],
    [_tableType, filters, roundings, aggregations],
    ctx
  ) => {
    console.log(
      'values table columns',
      getInstanceof(_table, Value.Table).columnNames
    );
    const [tableType, table] = Value.sortValue(
      _tableType,
      getInstanceof(_table, Value.Table)
    );
    return makeTreeValue(
      ctx,
      Unknown,
      getInstanceof(table, Value.Table),
      tableType,
      filters,
      roundings,
      aggregations
    );
  },
  explanation: 'make a sorted and aggregated tree out of a table.',
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};
