import { getDefined } from '@decipad/utils';
import { Type } from '..';
import { Value } from '../interpreter';
import { FractionValue } from '../interpreter/Value';
import { toExpandedBaseQuantity, fromExpandedBaseQuantity } from './convert';
import { zip } from '../utils';
import { automapValues } from '../dimtools';

async function autoconvertArgument(value: Value, type: Type): Promise<Value> {
  const typeLowestDims = type.reducedToLowest();
  if (typeLowestDims.unit) {
    return automapValues([type], [value], ([value]) => {
      if (value instanceof FractionValue) {
        const [, convertedValue] = toExpandedBaseQuantity(
          value.value,
          getDefined(typeLowestDims.unit)
        );
        return FractionValue.fromValue(convertedValue);
      }
      return value;
    });
  }
  return value;
}

export async function autoconvertResult(
  value: Value,
  type: Type
): Promise<Value> {
  const typeLowestDims = type.reducedToLowest();
  if (typeLowestDims.unit) {
    return automapValues([type], [value], ([value]) => {
      if (value instanceof FractionValue) {
        const [, reconvertedValue] = fromExpandedBaseQuantity(
          value.value,
          getDefined(typeLowestDims.unit)
        );
        return FractionValue.fromValue(reconvertedValue);
      }
      return value;
    });
  }
  return value;
}

export async function autoconvertArguments(
  values: Value[],
  types: Type[]
): Promise<Value[]> {
  return Promise.all(
    zip(values, types).map(([value, type]) => autoconvertArgument(value, type))
  );
}
