import { Type } from '..';
import type { Interpreter } from '../interpreter';
import { SerializedTypeKind, serializeType } from '../type';
import { UnknownValue, Unknown } from '../value';
import { validateResult } from '../validateResult';

export { UnknownValue, Unknown };
export * from './resultToValue';
export { Column } from './Column';
export type { ColumnLikeResult, Comparable } from './Column';

export function serializeResult<T extends SerializedTypeKind>(
  type: Type,
  _value: Interpreter.OneResult | null | undefined
): Result<T> {
  const value = validateResult(type, _value);
  const serializedType = serializeType(type);
  return {
    value,
    type: serializedType,
  } as Result<T>;
}
