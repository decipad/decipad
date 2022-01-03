import { BuiltinSpec } from './interfaces';
import { InferError, Type, build as t } from '../type';
import {
  AnyValue,
  Date,
  TimeQuantity,
  Range,
  StringValue,
  BooleanValue,
  FractionValue,
  Column,
  fromJS,
} from '../interpreter/Value';
import { getDefined } from '../utils';
import { AST } from '..';

export type OverloadTypeName =
  | 'number'
  | 'string'
  | 'boolean'
  | 'unit'
  | 'date'
  | 'time-quantity';

export interface OverloadedBuiltinSpec {
  argTypes: OverloadTypeName[];
  fnValues: (values: AnyValue[], types?: Type[]) => AnyValue;
  functor: (types: Type[], values?: AST.Expression[]) => Type;
  noAutoconvert?: boolean;
}

export const overloadBuiltin = (
  fName: string,
  argCount: number,
  overloads: OverloadedBuiltinSpec[]
): BuiltinSpec => {
  const byArgTypes = new Map(
    overloads.map((o) => [argTypesKey(o.argTypes), o])
  );

  function getOverload(values: AnyValue[]): OverloadedBuiltinSpec {
    const argTypeNames = values.map(getOverloadedTypeFromValue);
    return getDefined(
      byArgTypes.get(argTypesKey(argTypeNames)),
      `panic: did not find version of function ${fName} for arg types ${argTypeNames.join(
        ', '
      )}`
    );
  }

  const fnValues = (values: AnyValue[], types?: Type[]) => {
    return getOverload(values).fnValues(values, types);
  };

  const functor = (types: Type[]) => {
    const argTypeNames = types.map(getOverloadedTypeFromType);
    const overload = byArgTypes.get(argTypesKey(argTypeNames));

    if (overload == null) {
      return t.impossible(
        InferError.badOverloadedBuiltinCall(fName, argTypeNames)
      );
    } else {
      return overload.functor(types);
    }
  };

  const noAutoconvert = (values: AnyValue[]): boolean => {
    return getOverload(values).noAutoconvert || false;
  };

  return {
    argCount,
    fnValues,
    functor,
    noAutoconvert,
  };
};

// for string Maps
const argTypesKey = (types: OverloadTypeName[]) => types.join(';');

export const getOverloadedTypeFromValue = (val: AnyValue): OverloadTypeName => {
  if (val instanceof StringValue) {
    return 'string';
  } else if (val instanceof BooleanValue) {
    return 'boolean';
  } else if (val instanceof FractionValue) {
    return 'number';
  } else if (val instanceof Date) {
    return 'date';
  } else if (val instanceof TimeQuantity) {
    return 'time-quantity';
  } else if (val instanceof Range) {
    return 'number';
  } else if (val instanceof Column) {
    const col = val.getData();
    const item = fromJS(col[0]);
    return getOverloadedTypeFromValue(item);
  } else {
    throw new Error(
      `Could not call overloaded function on ${
        (val as { constructor: { name: string } })?.constructor.name
      }`
    );
  }
};

export const getOverloadedTypeFromType = (t: Type): OverloadTypeName => {
  if (t.type != null) {
    return t.type as 'number' | 'string' | 'boolean';
  } else if (t.date != null) {
    return 'date';
  } else if (t.rangeOf?.type) {
    return t.rangeOf.type as 'number' | 'string' | 'boolean';
  } else {
    throw new Error('Could not call overloaded function');
  }
};
