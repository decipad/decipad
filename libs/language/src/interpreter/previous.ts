// Accumulate values into a list by consuming an async iterable.

import { Value } from '../value';
import { Realm } from './Realm';

// Accumulates values into an array by consuming async iterable of values.
// Manages realm.previousValue too.
export const mapWithPrevious = async (
  realm: Realm,
  iter: () => AsyncIterable<Value>,
  initial: Value[] = []
) => {
  realm.previousValues = initial;

  for await (const result of iter()) {
    realm.previousValues.push(result);
  }

  return realm.previousValues;
};
