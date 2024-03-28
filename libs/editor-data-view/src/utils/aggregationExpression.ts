import { textify } from '@decipad/parse';
import {
  SerializedType,
  type Result,
  type Value,
} from '@decipad/remote-computer';
import { getDefined } from '@decipad/utils';
// import stringify from 'json-stringify-safe';
import { zip } from 'lodash';

const fixColumnName = (columnName?: string): string => {
  if (!columnName) {
    return 'Unknown';
  }
  const match = columnName.match(/.*(_[0-9]+)$/);
  if (match && match[1]) {
    return columnName.slice(0, columnName.indexOf(match[1]));
  }
  return columnName;
};

export const aggregationExpression = (
  tableName: string,
  columns: Array<Value.TreeColumn>,
  columnTypes: Array<SerializedType>,
  valuePath: Array<Result.OneResult>,
  aggregationName: string | undefined
): string => {
  // return stringify({
  //   tableName,
  //   columns,
  //   columnTypes,
  //   valuePath,
  //   aggregationName,
  // });
  const fixedColumnNames = columns.map((col) => fixColumnName(col.name));
  const zipped = zip(fixedColumnNames, columnTypes, valuePath);
  const tableExpression = zipped.reduce(
    (expr, [columnName, columnType, value], iter) => {
      const fixedColumnName = fixColumnName(columnName);
      if (value != null) {
        const columnExpression = `${
          iter === 0 ? expr : `(${expr})`
        }.${fixedColumnName}`;
        return `filter(${expr}, ${columnExpression} == ${textify(
          value,
          getDefined(columnType)
        )})`;
      }
      return expr;
    },
    tableName
  );
  const columnExpression = `(${tableExpression}).${
    fixedColumnNames[fixedColumnNames.length - 1]
  }`;
  return aggregationName
    ? `${aggregationName}(${columnExpression})`
    : columnExpression;
};
