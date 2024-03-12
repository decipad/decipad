import { textify } from '@decipad/parse';
import { type Value, type Result } from '@decipad/remote-computer';

// TODO: also generate pre-aggregation expressions
// TODO: also generate post-aggregation expressions
export const aggregationExpression = (
  tableName: string,
  columns: Array<Value.TreeColumn>,
  valuePath: Array<Result.Result>
): string => {
  return columns.reduce((expr, column, columnIndex) => {
    return `filter(\`${expr}\`, \`${tableName}\`.${column.name} == ${textify(
      valuePath[columnIndex]
    )})`;
  }, tableName);
};
