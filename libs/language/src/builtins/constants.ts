import Fraction from '@decipad/fraction';
import { fromJS, Value } from '../interpreter';
import { Type, build as t } from '../type';

export interface Constant {
  type: Type;
  value: Value;
}

const builtinConstants: Record<string, Constant> = {
  e: {
    type: t.number(),
    value: fromJS(new Fraction(Math.E)),
  },
  pi: {
    type: t.number(),
    value: fromJS(new Fraction(Math.PI)),
  },
  '%': {
    type: t.number(),
    value: fromJS(new Fraction(1, 100)),
  },
};

export const getConstantByName = (name: string): undefined | Constant => {
  return builtinConstants[name.toLowerCase()];
};
