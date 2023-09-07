import { getDefined, produce } from '@decipad/utils';
import { getUnitByName, type Realm, type Type } from '..';
import { NumberValue, Value } from '../value';
import { expandUnits, contractUnits } from './expand';
import { getInstanceof, zip } from '../utils';
import { automapValues } from '../dimtools';
import pSeries from 'p-series';

type TypeAndValue = [Type, Value];

async function autoconvertArgument(
  realm: Realm,
  value: Value,
  type: Type
): Promise<[Type, Value]> {
  const typeLowestDims = await type.reducedToLowest();
  const { unit: typeLowestDimsUnit } = typeLowestDims;
  if (typeLowestDimsUnit) {
    const [expandedUnit, expander] = expandUnits(typeLowestDimsUnit);
    const expandedValues = await automapValues(
      realm.inferContext,
      [type],
      [value],
      ([value]) => {
        if (value instanceof NumberValue) {
          return NumberValue.fromValue(expander(value.value));
        }
        return value;
      }
    );
    type = produce(type, () => {
      type.unit = expandedUnit ?? null;
    });
    return [type, expandedValues];
  }
  return [type, value];
}

const crossBaseConvert = async (
  realm: Realm,
  typeAndValues: Array<TypeAndValue>
): Promise<Value[]> => {
  return pSeries(
    typeAndValues.map(([sourceType, value]) => async () => {
      const { unit: sourceUnits } = sourceType;
      if (sourceUnits == null) {
        return value;
      }
      const convertedValue = value;
      for (const sourceUnit of sourceUnits) {
        const knownSourceUnit = getUnitByName(sourceUnit.unit);
        if (!knownSourceUnit) {
          break;
        }

        for (const [otherType] of typeAndValues) {
          const { unit: otherUnits } = otherType;
          if (otherUnits == null || otherUnits === sourceUnits) {
            return value;
          }
          for (const otherUnit of otherUnits) {
            const knownTargetUnit = getUnitByName(otherUnit.unit);
            if (!knownTargetUnit) {
              break;
            }
            if (knownSourceUnit.canConvertTo?.(knownTargetUnit.baseQuantity)) {
              console.log(
                `can convert ${knownSourceUnit.name} to ${knownTargetUnit.baseQuantity}`
              );
              return automapValues(
                realm.inferContext,
                [sourceType],
                [convertedValue],
                ([value]) =>
                  NumberValue.fromValue(
                    getDefined(knownSourceUnit.convertTo)(
                      knownTargetUnit.baseQuantity,
                      getInstanceof(value, NumberValue).value
                    )
                  )
              );
            } else {
              console.log(
                `CANNOT convert ${knownSourceUnit} to ${knownTargetUnit.baseQuantity}`
              );
            }
          }
        }
      }
      return convertedValue;
    })
  );
};

export async function autoconvertResult(
  realm: Realm,
  value: Value,
  type: Type
): Promise<Value> {
  const typeLowestDims = await type.reducedToLowest();
  if (typeLowestDims.unit) {
    const [, contractor] = contractUnits(getDefined(typeLowestDims.unit));
    return automapValues(realm.inferContext, [type], [value], ([value]) => {
      if (value instanceof NumberValue) {
        return NumberValue.fromValue(contractor(value.value));
      }
      return value;
    });
  }
  return Promise.resolve(value);
}

export async function autoconvertArguments(
  realm: Realm,
  values: Value[],
  types: Type[]
): Promise<Value[]> {
  console.log(
    'autoconvertArguments',
    values,
    types.map((t) => t.unit)
  );
  const autoConverted = await Promise.all(
    zip(values, types).map(async ([value, type]) =>
      autoconvertArgument(realm, value, type)
    )
  );

  return crossBaseConvert(realm, autoConverted);
}
