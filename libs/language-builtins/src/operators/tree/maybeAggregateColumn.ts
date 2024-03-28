// eslint-disable-next-line no-restricted-imports
import { Type, Value, buildType } from '@decipad/language-types';
import { getDefined } from '@decipad/utils';
import { BuiltinContextUtils } from '../../types';
import stringify from 'json-stringify-safe';

// eslint-disable-next-line no-underscore-dangle
const _maybeAggregateColumn = async (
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
    const argNames = getDefined(
      columnCellType.functionArgNames,
      'function arg names'
    );
    const argCount = getDefined(columnCellType.functionArgNames).length;
    const resultType = await ctx.callFunctor(
      body,
      argNames,
      [columnType, columnType].slice(0, argCount)
    );
    if (resultType.errorCause) {
      throw resultType.errorCause;
    }
    return ctx.callValue(
      body,
      argNames,
      [columnValue, fullColumnValue].slice(0, argCount)
    );
  }
  return undefined;
};

export const maybeAggregateColumn = async (
  ctx: BuiltinContextUtils,
  fullTable: Value.Table,
  columnName: string,
  columnValue: Value.ColumnLikeValue,
  columnType?: Type,
  aggregations?: Type
): Promise<Value.Value | undefined> => {
  try {
    return await _maybeAggregateColumn(
      ctx,
      fullTable,
      columnName,
      columnValue,
      columnType,
      aggregations
    );
  } catch (err) {
    console.error(
      `Error aggregating column ${columnName}`,
      stringify(err, null, '\t')
    );
    throw err;
  }
};
