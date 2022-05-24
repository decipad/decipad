import { Result } from '@decipad/computer';
import { from as fractionFrom } from '@decipad/fraction';
import { Aggregator } from '../types';
import { cellType } from '../utils/cellType';
import { sum } from './sum';

export const average: Aggregator = (input): Result.Result => {
  switch (cellType(input.type).kind) {
    case 'number':
      const { type, value } = sum(input) as Result.Result<'number'>;
      return {
        type,
        value: fractionFrom(value).div(input.value.length),
      };
  }
  throw new Error(`Don't know how to average input of type ${input.type.kind}`);
};
