import DeciNumber from '@decipad/number';
import { getOnly } from '@decipad/utils';
import { getOperatorByName } from './operators';
import { automapValues, automapValuesForReducer } from '../dimtools';

import { Value, fromJS } from '../value';
import { getDefined } from '../utils';
import { Realm, RuntimeError } from '../interpreter';
import { convertToMultiplierUnit, Type } from '../type';
import { autoconvertResult, autoconvertArguments } from '../units';
import { BuiltinSpec } from './interfaces';

function shouldAutoconvert(types: Type[]): boolean {
  if (types.length === 1) {
    return false;
  }
  if (types.length === 2) {
    const [typeA, typeB] = types.map((t) => t.reducedToLowest());
    if ((typeA.unit && !typeB.unit) || (typeB.unit && !typeA.unit)) {
      return false;
    }
  }
  return true;
}

function callBuiltinAfterAutoconvert(
  realm: Realm,
  funcName: string,
  builtin: BuiltinSpec,
  args: Value[],
  argTypes: Type[]
): Value {
  if (builtin.fnValuesNoAutomap) {
    return builtin.fnValuesNoAutomap(args, argTypes, realm);
  }

  const lowerDimFn = (argsLowerDims: Value[], typesLowerDims: Type[]) => {
    if (builtin.fn != null) {
      const argData = argsLowerDims.map((a) => a.getData());
      try {
        return fromJS(builtin.fn(argData, typesLowerDims));
      } catch (err) {
        if (err instanceof RuntimeError) {
          throw err;
        }
        console.error('Error calling fromJS with ', argData, typesLowerDims);
        console.error(err);
        throw new TypeError(
          `Error calling builtin ${funcName}: ${(err as Error).message}`
        );
      }
    } else if (builtin.fnValues != null) {
      return builtin.fnValues(argsLowerDims as Value[], typesLowerDims, realm);
    } else {
      /* istanbul ignore next */
      throw new Error('unreachable');
    }
  };

  if (builtin.isReducer) {
    const onlyArgType = getOnly(
      argTypes,
      'panic: isReducer used in a function with multiple arguments'
    );
    const onlyArg = getOnly(
      args,
      'panic: isReducer used in a function with multiple arguments'
    );

    return automapValuesForReducer(onlyArgType, onlyArg, lowerDimFn);
  }

  return automapValues(argTypes, args, lowerDimFn, builtin.argCardinalities);
}

const stages = ['autoConvertArguments', 'builtin', 'autoConvertResult'];

function callBuiltinNoAutoconvert(
  op: BuiltinSpec,
  realm: Realm,
  funcName: string,
  _args: Value[],
  argTypes: Type[],
  returnType: Type
): Value {
  const args =
    op.absoluteNumberInput && !returnType.unit
      ? argsForAbsoluteNumberInput(_args, argTypes)
      : _args;
  return callBuiltinAfterAutoconvert(realm, funcName, op, args, argTypes);
}

function argsForAbsoluteNumberInput(args: Value[], argTypes: Type[]): Value[] {
  return args.map((value, index) => {
    const type = argTypes[index];
    if (type.type === 'number') {
      const data = value.getData();
      if (data instanceof DeciNumber) {
        return fromJS(convertToMultiplierUnit(data, type.unit));
      }
    }
    return value;
  });
}

export function callBuiltin(
  realm: Realm,
  funcName: string,
  argsBeforeConvert: Value[],
  argTypes: Type[],
  returnType: Type
): Value {
  const op = getDefined(
    getOperatorByName(funcName),
    `panic: builtin not found: ${funcName}`
  );

  let stage = 0;
  const autoConvert =
    !!op.autoConvertArgs || (shouldAutoconvert(argTypes) && !op.noAutoconvert);
  if (!autoConvert) {
    return callBuiltinNoAutoconvert(
      op,
      realm,
      funcName,
      argsBeforeConvert,
      argTypes,
      returnType
    );
  }
  try {
    let args = autoConvert
      ? autoconvertArguments(argsBeforeConvert, argTypes)
      : argsBeforeConvert;

    if (op.absoluteNumberInput && !returnType.unit) {
      args = argsForAbsoluteNumberInput(args, argTypes);
    }

    stage += 1;
    const resultBeforeConvertingBack = callBuiltinAfterAutoconvert(
      realm,
      funcName,
      op,
      args,
      argTypes
    );
    stage += 1;
    return autoConvert
      ? autoconvertResult(resultBeforeConvertingBack, returnType)
      : resultBeforeConvertingBack;
  } catch (err) {
    if (
      process.env.NODE_ENV !== 'test' &&
      typeof jest === 'undefined' &&
      !(err instanceof RuntimeError)
    ) {
      console.error(`Error at stage ${stages[stage]}`, err);
    }
    throw new RuntimeError((err as Error)?.message || 'Unknown error');
  }
}
