// eslint-disable-next-line no-restricted-imports
import { Type, Value, buildType } from '@decipad/language-types';
import { getDefined } from '@decipad/utils';
import { BuiltinContextUtils } from '../../types';
import stringify from 'json-stringify-safe';
import { getAggregationDef } from './getAggregationDef';

// eslint-disable-next-line no-underscore-dangle
const _maybeAggregateColumn = async (
  ctx: BuiltinContextUtils,
  fullTable: Value.Table,
  columnName: string,
  columnValue: Value.ColumnLikeValue,
  columnType?: Type,
  aggregations?: Type
): Promise<Value.Value | undefined> => {
  if (!columnType || !aggregations) {
    return;
  }
  if (!columnType.cellType) {
    columnType = buildType.column(columnType);
  }
  const aggregationDef = getAggregationDef(fullTable, columnName, aggregations);
  if (!aggregationDef) {
    return undefined;
  }
  const { body, columnIndexInFullTable, argNames } = aggregationDef;

  const fullColumnValue = getDefined(fullTable.columns[columnIndexInFullTable]);

  const argCount = argNames.length;
  const resultType = await ctx.callFunctor(
    body,
    argNames,
    [getDefined(columnType), getDefined(columnType)].slice(0, argCount)
  );
  if (resultType.errorCause) {
    throw resultType.errorCause;
  }
  return ctx.callValue(
    body,
    argNames,
    [columnValue, fullColumnValue].slice(0, argCount)
  );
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
