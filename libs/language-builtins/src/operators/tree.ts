// eslint-disable-next-line no-restricted-imports
import {
  Result,
  Type,
  Unit,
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
import { ONE } from '@decipad/number';

type AggregationDirective = {
  operator: string;
  params: Type[];
};

type TableAggregationDirectives = ReadonlyMap<
  string,
  AggregationDirective | undefined
>;

const tableToAggregationDirectives = (
  table?: Type
): TableAggregationDirectives => {
  if (!table) {
    return new Map();
  }
  const columnNames = getDefined(table.columnNames);
  const columnTypes = getDefined(table.columnTypes);
  return new Map(
    columnNames.map((columnName, index) => {
      const operator = columnTypes[index].unit?.[0]?.unit;
      return [
        columnName,
        operator
          ? {
              operator,
              params: [columnTypes[index]],
            }
          : undefined,
      ];
    })
  );
};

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
    [buildType.column(columnType)],
    buildType.anything()
  );
};

const makeRealTreeValue = async (
  root: Result.OneResult,
  originalCardinality: number,
  table: Value.Table,
  tableType: Type,
  postAggregations: TableAggregationDirectives,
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
        postAggregations,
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
                postAggregations.get(columnName)
              )
            )?.getData(),
          };
        }
      )
    ),
    originalCardinality
  );
};

const preAggregate = async (
  ctx: BuiltinContextUtils,
  table: Value.Table,
  tableType: Type,
  preAggregations: Type
) =>
  Value.Table.fromNamedColumns(
    await Promise.all(
      table.columns.map(async (column, index) => {
        const preAggregationColumnIndex = getDefined(
          preAggregations.columnNames
        ).indexOf(table.columnNames[index]);
        if (preAggregationColumnIndex >= 0) {
          const preAggregationColumnAsUnits =
            preAggregations.columnTypes?.[preAggregationColumnIndex]?.unit;
          if (preAggregationColumnAsUnits) {
            const [operatorAsUnit, ...paramsAsUnits] =
              preAggregationColumnAsUnits;
            const columnInputType = buildType.column(
              getDefined(tableType?.columnTypes?.[index])
            );
            return ctx.callBuiltin(
              ctx,
              operatorAsUnit.unit,
              [
                column,
                ...paramsAsUnits.map(() => Value.NumberValue.fromValue(ONE)),
              ],
              [
                columnInputType,
                ...paramsAsUnits.map((unit) => buildType.number([unit])),
              ],
              columnInputType
            );
          }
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
  preAggregations?: Type,
  postAggregations?: Type
): Promise<Value.Tree> => {
  const table = preAggregations
    ? await preAggregate(ctx, _table, tableType, preAggregations)
    : _table;
  return makeRealTreeValue(
    root,
    1,
    table,
    tableType,
    tableToAggregationDirectives(postAggregations),
    ctx
  );
};

const aggregateFunctor = async (
  type: Type,
  preAggregation: [string | undefined, ...Unit.Unit[]],
  utils: BuiltinContextUtils
): Promise<Type> => {
  const [aggFunction, ...aggArgs] = preAggregation;
  if (!aggFunction) {
    return type;
  }
  const newType = await utils.callBuiltinFunctor(utils, aggFunction, [
    buildType.column(type),
    ...aggArgs.map((unit) => buildType.number([unit])),
  ]);

  return newType.cellType ?? newType;
};

export const tree: FullBuiltinSpec = {
  argCount: [1, 2, 3],
  functorNoAutomap: async ([table, _preAggregations], _, utils) =>
    (await table.isTable()).mapType(async (table) => {
      console.log('FUNCTOR', table.columnTypes, table.columnNames);
      let columnTypes = getDefined(table.columnTypes);
      const columnNames = getDefined(table.columnNames);

      if (_preAggregations) {
        const preAggregations = await _preAggregations.isTable();
        if (preAggregations.errorCause) {
          return preAggregations;
        }
        columnTypes = await Promise.all(
          columnTypes.map(async (type, index) => {
            const columnName = columnNames[index];
            const columnIndex = getDefined(preAggregations.columnNames).indexOf(
              columnName
            );
            if (columnIndex < 0) {
              return type;
            }
            const columnType = await getDefined(preAggregations.columnTypes)[
              columnIndex
            ].isScalar('number');
            if (columnType.errorCause) {
              return columnType;
            }
            return aggregateFunctor(
              type,
              [columnType.unit?.[0]?.unit, ...(columnType.unit ?? []).slice(1)],
              utils
            );
          })
        );
      }

      return buildType.tree({
        columnTypes,
        columnNames,
      });
    }),
  fnValuesNoAutomap: async (
    [table],
    [tableType, preAggregations, postAggregations],
    ctx
  ) =>
    makeTreeValue(
      ctx,
      Unknown,
      getInstanceof(table, Value.Table),
      tableType,
      preAggregations,
      postAggregations
    ),
  explanation: 'make a sorted and aggregated tree out of a table.',
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};
