import Fraction from 'fraction.js';
import { OneResult } from './interpreter-types';

// TODO: should receive `Result` and return `SerializedResult`, should it be recursive?
export function serializeValue(value: OneResult): SerializedOneResult {
  if (value instanceof Fraction) {
    return { d: value.d, n: value.n, s: value.s };
  }
  return value;
}

export type SerializedResultNumber = { d: number; n: number; s: number };
export type SerializedResultBoolean = boolean;
export type SerializedResultString = string;

export type SerializedResultDate = number;

export type SerializedResultScalar =
  | SerializedResultNumber
  | SerializedResultBoolean
  | SerializedResultString;
export type SerializedResultColumn = OneResult[];

// TODO range result?
export type SerializedOneResult =
  | SerializedResultScalar
  | SerializedResultDate
  | SerializedResultColumn;
export type SerializedResult = SerializedOneResult[];
