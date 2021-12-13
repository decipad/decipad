import {
  SerializedType,
  SerializedTypeKind,
  serializeType,
} from '../type/serialization';
import {
  SerializedOneResult,
  SerializedResultColumn,
  SerializedResultDate,
  SerializedResultNumber,
  SerializedResultScalar,
  serializeValue,
} from '../interpreter/serialization';
import { Type } from '..';
import { OneResult } from '../interpreter/interpreter-types';

// Can be used as Result to represent the entire spectrum of possible result values and types or
// Result<'number'> to represent a specific kind of result value and type.
export interface Result<T extends SerializedTypeKind = SerializedTypeKind> {
  value: T extends 'column'
    ? SerializedResultColumn
    : T extends 'date'
    ? SerializedResultDate
    : T extends 'number'
    ? SerializedResultNumber
    : T extends 'range'
    ? SerializedResultColumn
    : T extends 'scalar'
    ? SerializedResultScalar
    : T extends 'table'
    ? SerializedResultColumn[]
    : SerializedOneResult;
  type: T extends SerializedTypeKind ? Extract<SerializedType, { kind: T }> : T;
}

export function serializeResult(
  type: Type,
  value: OneResult
): Result<SerializedTypeKind> {
  const serializedType = serializeType(type);
  const serializedValue = serializeValue(value);
  return {
    value: serializedValue,
    type: serializedType,
  };
}
