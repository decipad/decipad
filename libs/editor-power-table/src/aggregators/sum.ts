import { Interpreter, Result } from '@decipad/computer';
import Fraction, { F, from as fractionFrom } from '@decipad/fraction';
import { Aggregator } from '../types';
import { cellType } from '../utils/cellType';

const rawSumReducer = (sum: Fraction, element: Fraction): Fraction =>
  sum.add(element);

const sumReducerForNumbers = (input: Interpreter.ResultNumber[]): Fraction =>
  input.map(fractionFrom).reduce(rawSumReducer, F(0));

export const sum: Aggregator = (input): Result.Result => {
  const cType = cellType(input.type);
  switch (cType.kind) {
    case 'number': {
      return {
        type: cType,
        value: sumReducerForNumbers(input.value as Interpreter.ResultNumber[]),
      };
    }
  }
  throw new Error(`Don't know how to average input of type ${input.type.kind}`);
};
