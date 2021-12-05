import Fraction from 'fraction.js';
import { Type } from '..';
import { Value } from '../interpreter';
import { fromJS } from '../interpreter/Value';
import { toExpandedBaseQuantity, fromExpandedBaseQuantity } from './convert';
import { zip, getInstanceof } from '../utils';

function autoconvertArgument(value: Value, type: Type): Value {
  if (type.unit) {
    const n = getInstanceof(value.getData(), Fraction);
    const [, convertedValue] = toExpandedBaseQuantity(n, type.unit);
    console.log('autoconverted to', convertedValue.toString());
    return fromJS(convertedValue);
  }
  return value;
}

export function autoconvertResult(value: Value, type: Type): Value {
  if (type.unit) {
    const n = getInstanceof(value.getData(), Fraction);
    const [, reconvertedValue] = fromExpandedBaseQuantity(n, type.unit);
    console.log('reautoconverted back to', reconvertedValue.toString());
    return fromJS(reconvertedValue);
  }
  return value;
}

export function autoconvertArguments(values: Value[], types: Type[]): Value[] {
  return zip(values, types).map(([value, type]) =>
    autoconvertArgument(value, type)
  );
}
