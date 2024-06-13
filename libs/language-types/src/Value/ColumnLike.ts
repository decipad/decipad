import type { Result, Value } from '@decipad/language-interfaces';
import { LeanColumn } from './LeanColumn';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const isColumnLike = (thing: any): thing is Value.ColumnLikeValue => {
  const col = thing as Value.ColumnLikeValue;
  return typeof col === 'object' && typeof col?.lowLevelGet === 'function';
};

export const getColumnLike = (
  thing: Value.Value | undefined,
  message = 'panic: expected column-like value'
): Value.ColumnLikeValue => {
  if (!isColumnLike(thing)) {
    console.error('expected column-like value', thing);
    throw new Error(message);
  }
  return thing;
};

// move this somewhere else
export const getWasmId = async (
  thing: Value.Value | undefined
): Promise<string | undefined> => {
  if (!(thing instanceof LeanColumn)) {
    return undefined;
  }

  const data = await thing.getGetData();
  if (typeof data !== 'function') {
    return undefined;
  }

  return data.WASM_ID;
};

export const getWasmRealmId = async (
  thing: Value.Value | undefined
): Promise<Result.ResultGenerator['WASM_REALM_ID'] | undefined> => {
  if (!(thing instanceof LeanColumn)) {
    return undefined;
  }

  const data = await thing.getGetData();
  if (typeof data !== 'function') {
    return undefined;
  }

  return data.WASM_REALM_ID;
};

// const isConcreteColumn = (thing: Value.Value | undefined): thing is Value.
