import { Value, columnValueToResultValue } from '@decipad/language-types';
import { Interpreter } from '../interpreter';

export const tableValueToTableResultValue = (
  v: Value.Table
): Interpreter.ResultTable => v.columns.map(columnValueToResultValue);
