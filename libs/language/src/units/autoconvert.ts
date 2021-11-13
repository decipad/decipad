import { Type } from '..';
import { Value } from '../interpreter';
import { fromJS } from '../interpreter/Value';
import {
  convertFromBaseUnitIfKnown,
  convertToBaseUnitIfKnown,
} from './convert';

function autoconvertBackToResult(value: Value, type: Type): Value {
  if (type.type === 'number') {
    const units = (type.unit && type.unit.args) || [];
    return fromJS(
      units.reduce(
        (acc, unit) => convertFromBaseUnitIfKnown(acc, unit.unit),
        value.getData() as number
      )
    );
  }
  return value;
}

function autoconvertFactor(n: number, type: Type): number {
  if (type.type === 'number') {
    const units = (type.unit && type.unit.args) || [];
    return units.reduce(
      (acc, unit) => convertToBaseUnitIfKnown(acc, unit.unit),
      n
    );
  }

  return n;
}

function autoconvertArguments(values: Value[], types: Type[]): Value[] {
  if (values.length !== types.length) {
    throw new TypeError('values and types should have the same length');
  }

  return values.map((value, index) => autoconvertArgument(value, types[index]));
}

export function autoconverting(
  values: Values[],
  types: Type[],
  fn: (values: Values[]) => Value
) {
  if (type.type === 'number') {
  const normalizedValues = autoconvertArguments(values, types);
  const normalizedResult = fn(normalizedValues);
  return
}

