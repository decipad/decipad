import { textify } from '@decipad/parse';
import {
  SerializedType,
  type Result,
  type Value,
} from '@decipad/remote-computer';
import { getDefined } from '@decipad/utils';
// import stringify from 'json-stringify-safe';
import { zip } from 'lodash';
import { getAggregationById } from '../../../language-aggregations/src/aggregations';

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

const isComplexExpression = (expr: string): boolean =>
  expr.includes('.') || expr.includes('(');
const maybeEncloseExpression = (expr: string): string =>
  isComplexExpression(expr) ? `(${expr})` : expr;

const maybeAggregateExpression = (
  expr: string,
  aggregationId: string | undefined
): string => {
  if (!aggregationId) {
    return expr;
  }
  const aggregation = getAggregationById(aggregationId);
  if (!aggregation) {
    return expr;
  }
  return aggregation.expression(expr, {
    sum: `sum(${expr})`,
  });
};

export const aggregationExpression = (
  tableName: string,
  columns: Array<Value.TreeColumn>,
  columnTypes: Array<SerializedType>,
  valuePath: Array<Result.OneResult>,
  aggregationName: string | undefined,
  rounding: string | undefined
): string | undefined => {
  // console.log('aggregationExpression', {
  //   tableName,
  //   columns,
  //   columnTypes,
  //   valuePath,
  //   aggregationName,
  // });
  if (!aggregationName) {
    return undefined;
  }
  if (rounding) {
    console.log('ROUNDING!', rounding);
  }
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
  const columnExpression = `${maybeEncloseExpression(tableExpression)}.${
    fixedColumnNames[fixedColumnNames.length - 1]
  }`;
  const roundedColumnExpression = rounding
    ? `round(${columnExpression}, ${rounding})`
    : columnExpression;
  return maybeAggregateExpression(roundedColumnExpression, aggregationName);
};
