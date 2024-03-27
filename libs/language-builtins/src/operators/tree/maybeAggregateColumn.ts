// eslint-disable-next-line no-restricted-imports
import { Type, Value, buildType } from '@decipad/language-types';
import { getDefined } from '@decipad/utils';
import { BuiltinContextUtils } from '../../types';

export const maybeAggregateColumn = async (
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
