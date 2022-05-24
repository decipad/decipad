import { Interpreter } from '@decipad/computer';
import Fraction, { from as fractionFrom, F } from '@decipad/fraction';
import { Aggregator } from '../types';
import { cellType } from '../utils/cellType';

const rawMinReducer = (
  previousMax: Fraction | number,
  element: Fraction
): Fraction | number => {
  if (previousMax instanceof Fraction) {
    const diff = previousMax.compare(element);
    if (diff > 0) {
      return element;
    }
  }
  return element;
};

const minReducerForNumbers = (
  input: Interpreter.ResultNumber[]
): Fraction | undefined => {
  const result = input.map(fractionFrom).reduce(rawMinReducer, Infinity);
  if (result instanceof Fraction) {
    return result;
  }
  return undefined;
};

export const min: Aggregator = (input) => {
  const cType = cellType(input.type);
  switch (cType.kind) {
    case 'number':
      const value = minReducerForNumbers(
        input.value as Interpreter.ResultNumber[]
      );
      if (value == null) {
        return undefined;
      }
      return {
        type: cType,
        value,
      };
  }
  throw new Error(`Don't know how to average input of type ${input.type.kind}`);
};
