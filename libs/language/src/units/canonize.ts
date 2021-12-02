import Fraction from 'fraction.js';
import produce from 'immer';
import { getDefined } from '@decipad/utils';
import { identity } from '../utils';
import { Unit } from '../parser/ast-types';
import { simplifyUnitsArgs } from '../type/units';
import { getUnitByName, UnitOfMeasure } from './known-units';
import { baseUnitForBaseQuantity } from './base-units';

type Converter = (n: Fraction) => Fraction;

type CanonicalUnitAndValueConversion = [Unit[], Converter];

function newConverterAndUnit(
  oldConverter: Converter,
  fromUnit: Unit,
  fromNonBaseUnit: UnitOfMeasure,
  toUnit: UnitOfMeasure
): [Unit, Converter] {
  if (
    fromNonBaseUnit.doesNotScaleOnConversion ||
    toUnit.doesNotScaleOnConversion
  ) {
    return [fromUnit, oldConverter];
  }
  const newConvert = (n: Fraction): Fraction =>
    fromNonBaseUnit
      .toBaseQuantity(oldConverter(n))
      .mul(fromUnit.multiplier ** fromUnit.exp);
  const newUnit = produce(fromUnit, (unit) => {
    unit.unit = toUnit.name;
    unit.multiplier = 1;
  });
  return [newUnit, newConvert];
}

export function canonicalUnitAndValueConversion(
  units: Unit[] | null
): CanonicalUnitAndValueConversion {
  const [baseUnits, convert] = (
    units ?? []
  ).reduce<CanonicalUnitAndValueConversion>(
    ([units, convert], unit) => {
      const knownUnit = getUnitByName(unit.unit);
      if (knownUnit) {
        const baseUnitName = baseUnitForBaseQuantity(knownUnit.baseQuantity);
        if (baseUnitName !== knownUnit.name) {
          const [newUnit, newConvert] = newConverterAndUnit(
            convert,
            unit,
            knownUnit,
            getDefined(
              getUnitByName(baseUnitName),
              `panic: no unit with name ${baseUnitName}`
            )
          );
          return [[...units, newUnit], newConvert];
        }
      }
      return [[...units, unit], convert];
    },
    [[], identity] as CanonicalUnitAndValueConversion
  );
  return [simplifyUnitsArgs(baseUnits ?? []), convert];
}
