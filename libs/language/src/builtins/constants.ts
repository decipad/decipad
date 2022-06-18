import Fraction from '@decipad/fraction';
import { once } from 'ramda';
import { fromJS, Value } from '../interpreter';
import { Type, build as T } from '../type';

export interface Constant {
  type: Type;
  value: Value;
}

const builtinConstants = once(
  (): Record<string, Constant> => ({
    e: {
      type: T.number(null),
      value: fromJS(new Fraction(Math.E)),
    },
    pi: {
      type: T.number(null),
      value: fromJS(new Fraction(Math.PI)),
    },
    '%': {
      type: T.number(),
      value: fromJS(new Fraction(1, 100)),
    },
  })
);

export const getConstantByName = (name: string): undefined | Constant => {
  return builtinConstants()[name.toLowerCase()];
};
