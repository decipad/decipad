import Fraction from '@decipad/fraction';
import { Value } from './Value';

type ValueFunction = (...args: Value[]) => Result | Promise<Value>;

export type ResultScalar =
  | bigint
  | boolean
  | string
  | Fraction
  | symbol
  | ValueFunction;
export type ResultColumn = OneResult[];

export type OneResult = ResultScalar | ResultColumn;
export type Result = OneResult[];
