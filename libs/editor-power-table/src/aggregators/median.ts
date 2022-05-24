import { Interpreter, Result } from '@decipad/computer';
import { Aggregator } from '../types';
import { cellType } from '../utils/cellType';

const medianOf = (
  input: Interpreter.ResultColumn
): Interpreter.OneResult | undefined => {};

export const median: Aggregator = (input) => {
  const cType = cellType(input.type);
  const value = medianOf(input.value);
  if (value == null) {
    return undefined;
  }
  return {
    type: cType,
    value: medianOf(input.value),
  };
};
