import { Type } from '..';
import { Value } from '../interpreter';
import { fromJS } from '../interpreter/Value';
import {
  convertFromBaseUnitIfKnown,
  convertToBaseUnitIfKnown,
} from './convert';

export function autoconvertResult(value: Value, type: Type): Value {
  if (type.type === 'number') {
    const units = (type.unit && type.unit.args) || [];
    return fromJS(
      units.reduce(
        (acc, unit) =>
          acc * convertFromBaseUnitIfKnown(1, unit.unit) ** unit.exp,
        value.getData() as number
      )
    );
  }
  return value;
}

function autoconvertArgument(value: Value, type: Type): Value {
  if (type.type === 'number') {
    const units = (type.unit && type.unit.args) || [];
    return fromJS(
      units.reduce(
        (acc, unit) => acc * convertToBaseUnitIfKnown(1, unit.unit) ** unit.exp,
        value.getData() as number
      )
    );
  }
  return value;
}

export function autoconvertArguments(values: Value[], types: Type[]): Value[] {
  if (values.length !== types.length) {
    throw new TypeError('values and types should have the same length');
  }

  return values.map((value, index) => autoconvertArgument(value, types[index]));
}
