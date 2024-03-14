import {
  SerializedType,
  type Result,
  type Value,
} from '@decipad/remote-computer';

// TODO: also generate pre-aggregation expressions
// TODO: also generate post-aggregation expressions
export const aggregationExpression = (
  tableName: string,
  columns: Array<Value.TreeColumn>,
  columnTypes: Array<SerializedType>,
  valuePath: Array<Result.OneResult>
): string => {
  return 'TODO: implement aggregationExpression';
  // return columns.reduce((expr, column, columnIndex) => {
  //   return `filter(\`${expr}\`, \`${tableName}\`.${column.name} == ${textify(
  //     valuePath[columnIndex],
  //     columnTypes[columnIndex]
  //   )})`;
  // }, tableName);
};
