/* eslint-disable no-await-in-loop */
import FFraction, { FractionLike, isFractionLike } from '@decipad/fraction';
import { zip } from '@decipad/utils';
import { DeepReadonly } from 'utility-types';
import { RuntimeError } from './RuntimeError';
import {
  Value,
  FractionValue,
  StringValue,
  BooleanValue,
  Date as DateValue,
  isColumnLike,
} from './Value';

export type CompareResult = -1 | 0 | 1;

export type Comparable =
  | DeepReadonly<Value>
  | string
  | boolean
  | number
  | bigint
  | FFraction
  | FractionLike
  | ReadonlyArray<Comparable>;

/** Returns the sign of a comparison between two things, whatever they may be */
async function compareToNumber(
  a: Comparable,
  b: Comparable
): Promise<number | bigint> {
  if (isFractionLike(a) && isFractionLike(b)) {
    if (a instanceof FFraction && b instanceof FFraction) {
      return a.compare(b);
    }
    return new FFraction(a).compare(new FFraction(b));
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a > b ? 1 : a === b ? 0 : -1;
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return Number(a) - Number(b);
  }
  if (typeof a === 'bigint' && typeof b === 'bigint') {
    return a - b;
  }
  if (a instanceof FractionValue && b instanceof FractionValue) {
    return a.value.compare(b.value);
  }
  if (a instanceof StringValue && b instanceof StringValue) {
    return a.value === b.value ? 0 : a.value < b.value ? -1 : 1;
  }
  if (a instanceof BooleanValue && b instanceof BooleanValue) {
    return ((a.value && 1) || 0) - ((b.value && 1) || 0);
  }
  if (a instanceof DateValue && b instanceof DateValue) {
    return a.moment < b.moment ? -1 : a.moment === b.moment ? 0 : 1;
  }
  if (isColumnLike(a) && isColumnLike(b)) {
    return compareToNumber(await a.values, await b.values);
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const lengthComparison = a.length - b.length;

    if (lengthComparison === 0) {
      for (const [aItem, bItem] of zip(a, b)) {
        const thisItem = await compare(aItem, bItem);

        if (thisItem !== 0) {
          return thisItem;
        }
      }
    }

    return lengthComparison;
  }
  throw new RuntimeError(
    `Don't know how to compare ${a} (${typeof a}) against ${b} (${typeof b})`
  );
}

const sign = (diff: number | bigint): CompareResult => {
  if (typeof diff === 'number') {
    return diff > 0 ? 1 : diff < 0 ? -1 : 0;
  }
  return diff > 0n ? 1 : diff < 0n ? -1 : 0;
};

export async function compare(
  a: Comparable,
  b: Comparable
): Promise<CompareResult> {
  return sign(await compareToNumber(a, b));
}
