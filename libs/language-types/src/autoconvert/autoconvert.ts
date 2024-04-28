import { getDefined, getInstanceof, zip } from '@decipad/utils';
import DeciNumber, { ONE } from '@decipad/number';
import type { Unit } from '@decipad/language-units';
import {
  contractUnits,
  expandUnits,
  getUnitByName,
} from '@decipad/language-units';
import type { ContextUtils } from '../ContextUtils';
import type { Value } from '../Value';
import { FMappedColumn, NumberValue } from '../Value';
import { serializeType, type Type } from '../Type';
import { arrayOfOnes, automapValues } from '../Dimension';
import { isColumnLike } from '@decipad/column';
import { getResultGenerator } from '../utils';
import stringify from 'json-stringify-safe';

type TypeAndValue = [Type, Value];

async function autoconvertArgument(
  ctx: ContextUtils,
  value: Value,
  type: Type,
  availableCardinalities: number[][]
): Promise<[Type, Value]> {
  const typeLowestDims = await type.reduced();
  const serializedTypeLowestDims = serializeType(typeLowestDims);
  const { unit: typeLowestDimsUnit } = typeLowestDims;
  if (typeLowestDimsUnit) {
    const [, expander] = expandUnits(typeLowestDimsUnit);
    const expandedValues = await automapValues(
      ctx,
      [type],
      [value],
      async ([value]) => {
        if (isColumnLike(value)) {
          return FMappedColumn.fromGeneratorAndType(
            getResultGenerator(await value.getData()),
            serializedTypeLowestDims,
            async (value) => expander(getInstanceof(value, DeciNumber)),
            `autoconvertArgument<${stringify(serializeType(type))}>`
          );
        } else if (value instanceof NumberValue) {
          return NumberValue.fromValue(expander(value.value));
        }
        return value;
      },
      availableCardinalities
    );
    return [type, expandedValues];
  }
  return [type, value];
}

const crossBaseConvert = async (
  ctx: ContextUtils,
  typeAndValues: Array<TypeAndValue>
): Promise<Value[]> => {
  const consumedUnits = new Set<Unit.Unit>();
  return Promise.all(
    typeAndValues.map(async ([sourceType, value]) => {
      const { unit: sourceUnits } = sourceType;
      if (sourceUnits == null) {
        return value;
      }
      let convertedValue = value;
      for (const sourceUnit of sourceUnits) {
        if (consumedUnits.has(sourceUnit)) {
          continue;
        }
        const knownSourceUnit = getUnitByName(sourceUnit.unit);
        if (!knownSourceUnit) {
          continue;
        }

        for (const [otherType] of typeAndValues) {
          const { unit: otherUnits } = otherType;
          if (otherUnits == null || otherUnits === sourceUnits) {
            continue;
          }
          for (const otherUnit of otherUnits) {
            if (consumedUnits.has(otherUnit)) {
              continue;
            }
            const knownTargetUnit = getUnitByName(otherUnit.unit);
            if (
              !knownTargetUnit ||
              knownSourceUnit.name === knownTargetUnit.name ||
              knownSourceUnit.name === knownTargetUnit.baseQuantity
            ) {
              continue;
            }
            if (knownSourceUnit.canConvertTo?.(knownTargetUnit.baseQuantity)) {
              consumedUnits.add(otherUnit);
              consumedUnits.add(sourceUnit);
              // eslint-disable-next-line no-await-in-loop
              convertedValue = await automapValues(
                ctx,
                [sourceType],
                [convertedValue],
                ([value]) => {
                  const previousValue = getInstanceof(value, NumberValue).value;
                  const convert = getDefined(knownSourceUnit.convertTo);
                  const convFactor = convert(
                    knownTargetUnit.baseQuantity,
                    ONE
                  ).pow(sourceUnit.exp);
                  const newValue = previousValue.mul(convFactor);
                  return NumberValue.fromValue(newValue);
                }
              );
              break;
            }
          }
        }
      }
      return convertedValue;
    })
  );
};

export async function autoconvertResult(
  ctx: ContextUtils,
  value: Value,
  type: Type,
  fName: string,
  availableCardinalities: number[][] = [arrayOfOnes(1)]
): Promise<Value> {
  const typeLowestDims = await type.reduced();
  if (typeLowestDims.unit) {
    const [, contractor] = contractUnits(getDefined(typeLowestDims.unit));
    return automapValues(
      ctx,
      [type],
      [value],
      async ([value]) => {
        if (isColumnLike(value)) {
          return FMappedColumn.fromGeneratorAndType(
            getResultGenerator(await value.getData()),
            serializeType(await type.reduced()),
            async (value) => contractor(getInstanceof(value, DeciNumber)),
            `autoconvertResult<${fName}(type: ${stringify(
              serializeType(type)
            )}, value: ${stringify(value)})>`
          );
        } else if (value instanceof NumberValue) {
          return NumberValue.fromValue(contractor(value.value));
        }
        return value;
      },
      availableCardinalities
    );
  }
  return value;
}

export async function autoconvertArguments(
  ctx: ContextUtils,
  values: Value[],
  types: Type[],
  availableCardinalities: number[][] = [arrayOfOnes(values.length)]
): Promise<Value[]> {
  const autoConverted = await Promise.all(
    zip(values, types).map(async ([value, type], index) =>
      autoconvertArgument(
        ctx,
        value,
        type,
        availableCardinalities.map((cardinality) => [cardinality[index]])
      )
    )
  );

  return crossBaseConvert(ctx, autoConverted);
}
