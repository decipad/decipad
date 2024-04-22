// eslint-disable-next-line no-restricted-imports

// eslint-disable-next-line no-restricted-imports
import { Value, type Type } from '@decipad/language-types';
import type { FullBuiltinSpec, Functor, Evaluator } from './interfaces';
import { callBuiltinFunctor } from './callBuiltinFunctor';
import { callBuiltin } from './callBuiltin';

export const overloadBuiltin = (
  fName: string,
  argCount: number | number[],
  overloads: FullBuiltinSpec[],
  operatorKind?: 'prefix' | 'infix'
): FullBuiltinSpec => {
  const functor: Functor = async (types, values, context) => {
    let lastError: Type | undefined;
    for (const overload of overloads) {
      if (overload.argCount === types.length) {
        // eslint-disable-next-line no-await-in-loop
        const result = await callBuiltinFunctor(
          context,
          fName,
          types,
          values,
          overload
        );
        if (result.errorCause != null) {
          return result;
        }
        lastError = result;
      }
    }
    if (!lastError) {
      throw new Error(
        `panic: could not find overload for ${fName}(${getArgTypeKey(types)})`
      );
    }
    return lastError;
  };

  const fnValues: Evaluator = async (values, argTypes, utils, valueNodes) => {
    if (values.find(Value.isUnknownValue)) {
      return Value.UnknownValue;
    }
    let selectedOverload: FullBuiltinSpec | undefined;
    let returnType: Type | undefined;
    for (const overload of overloads) {
      if (overload.argCount !== argTypes.length) {
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
      returnType = await callBuiltinFunctor(
        utils,
        fName,
        argTypes,
        valueNodes,
        overload
      );
      if (returnType.errorCause != null) {
        selectedOverload = overload;
        break;
      }
    }
    if (!selectedOverload || !returnType) {
      throw new Error(
        `panic: could not find overload for ${fName}(${getArgTypeKey(
          argTypes
        )})`
      );
    }

    return callBuiltin(
      utils,
      fName,
      values,
      argTypes,
      returnType,
      valueNodes,
      selectedOverload
    );
  };

  return {
    argCount,
    fnValues,
    functor,
    operatorKind,
  };
};

export const getOverloadedTypeFromValue = (
  val: Value.Value
): OverloadTypeName | null => {
  if (val instanceof Value.StringValue) {
    return 'string';
  } else if (val instanceof Value.BooleanValue) {
    return 'boolean';
  } else if (val instanceof Value.NumberValue) {
    return 'number';
  } else if (val instanceof Value.DateValue) {
    return 'date';
  } else if (val instanceof Range) {
    return 'range';
  } else {
    return null;
  }
};
export const getOverloadedTypeFromType = (t: Type): OverloadTypeName | null => {
  if (t.type != null) {
    return t.type;
  } else if (t.date != null) {
    return 'date';
  } else if (t.rangeOf) {
    return 'range';
  } else {
    return null;
  }
};

export type OverloadTypeName =
  | 'number'
  | 'string'
  | 'boolean'
  | 'unit'
  | 'date'
  | 'range';

// for string Maps
const argTypesKey = (types: (OverloadTypeName | null)[]) => types.join(';');

const getArgTypeKey = (types: Type[]): string =>
  argTypesKey(types.map(getOverloadedTypeFromType));
