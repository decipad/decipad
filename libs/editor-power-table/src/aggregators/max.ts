import { Interpreter } from '@decipad/computer';
import Fraction, { from as fractionFrom, F } from '@decipad/fraction';
import { Aggregator } from '../types';
import { cellType } from '../utils/cellType';

const rawMaxReducer = (
  previousMax: Fraction | number,
  element: Fraction
): Fraction | number => {
  if (previousMax instanceof Fraction) {
    const diff = previousMax.compare(element);
    if (diff < 0) {
      return element;
    }
  }
  return element;
};

const maxReducerForNumbers = (
  input: Interpreter.ResultNumber[]
): Fraction | undefined => {
  const result = input.map(fractionFrom).reduce(rawMaxReducer, -Infinity);
  if (result instanceof Fraction) {
    return result;
  }
  return undefined;
};

export const max: Aggregator = (input) => {
  const cType = cellType(input.type);
  switch (cType.kind) {
    case 'number':
      const value = maxReducerForNumbers(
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
