import { getOperatorByName } from './operators';
import { automapValues, automapValuesForReducer } from '../dimtools';

import { Value, AnyValue, Column, fromJS } from '../interpreter/Value';
import { getDefined, getInstanceof } from '../utils';
import type { Type } from '../type';
import { autoconvertResult, autoconvertArguments } from '../units';
import { BuiltinSpec } from './interfaces';

function requireNonNull<T>(thing: T): T {
  if (thing == null) {
    throw new TypeError('null value detected');
  }
  return thing;
}

function callBuiltinAfterAutoconvert(
  funcName: string,
  builtin: BuiltinSpec,
  args: Value[],
  argTypes: Type[],
  returnType: Type
): Value | Promise<Value> {
  if (builtin.fnValuesNoAutomap) {
    console.log('calling builtin.fnValuesNoAutomap', returnType);
    return builtin.fnValuesNoAutomap(args, argTypes, returnType);
  }

  const lowerDimFn = (argsLowerDims: Value[]): Value | Promise<Value> => {
    if (builtin.fn != null) {
      const argData = argsLowerDims.map((a) => a.getData()).map(requireNonNull);
      try {
        return fromJS(builtin.fn(...argData));
      } catch (err) {
        console.error(err);
        throw new TypeError(
          `Error calling builtin ${funcName}: ${(err as Error).message}`
        );
      }
    } else if (builtin.fnValues != null) {
      return builtin.fnValues(...(argsLowerDims as AnyValue[]));
    } else {
      /* istanbul ignore next */
      throw new Error('unreachable');
    }
  };

  if (builtin.isReducer) {
    return automapValuesForReducer(
      argTypes[0],
      getInstanceof(args[0], Column),
      lowerDimFn
    );
  }

  return automapValues(argTypes, args, lowerDimFn, builtin.argCardinalities);
}

export async function callBuiltin(
  funcName: string,
  argsBeforeConvert: Value[],
  argTypes: Type[],
  returnType: Type
): Promise<Value> {
  const op = getDefined(
    getOperatorByName(funcName),
    `panic: builtin not found: ${funcName}`
  );

  if (op.aliasFor) {
    return callBuiltin(op.aliasFor, argsBeforeConvert, argTypes, returnType);
  }

  const args = op.noAutoconvert
    ? argsBeforeConvert
    : await autoconvertArguments(argsBeforeConvert, argTypes);

  const resultBeforeConvertingBack = await callBuiltinAfterAutoconvert(
    funcName,
    op,
    args,
    argTypes,
    returnType
  );

  const result = op.noAutoconvert
    ? resultBeforeConvertingBack
    : autoconvertResult(resultBeforeConvertingBack, returnType);

  return result;
}
