import Fraction from 'fraction.js';
import { produce } from 'immer';
import { getUnitByName } from '../known-units';
import { AST } from '../../parser';
import { baseUnitForBaseQuantity } from '../base-units';
import { identity } from '../../utils';
import { stringifyUnitArgs } from '../../type/units';
import { expandUnits } from './expand-units';
import { Converter, ExpandUnitResult } from '.';

/* expandToCanonicalUnits */

function expandToNoMultiplierUnits(units: AST.Units): [AST.Units, Converter] {
  const [expandedUnits, converter] = expandUnits(units);
  const [canonicalExpandedUnits, newConverter] = (
    expandedUnits?.args ?? []
  ).reduce(
    ([expandedUnits, convert], maybeCanonicalUnit) => {
      if (maybeCanonicalUnit.multiplier ** maybeCanonicalUnit.exp !== 1) {
        const knownUnit = getUnitByName(maybeCanonicalUnit.unit);
        if (knownUnit && knownUnit.doesNotScaleOnConversion) {
          throw new TypeError(
            `Cannot use multiplier or exponent in unit ${maybeCanonicalUnit.unit}`
          );
        }
        const canonicalUnit = produce(maybeCanonicalUnit, (unit) => {
          unit.multiplier = 1;
        });
        const newConverter = (n: Fraction): Fraction =>
          convert(n).mul(
            maybeCanonicalUnit.multiplier ** maybeCanonicalUnit.exp
          );
        return [[...expandedUnits, canonicalUnit], newConverter];
      }
      return [[...expandedUnits, maybeCanonicalUnit], convert];
    },
    [[], converter] as ExpandUnitResult
  );
  return [
    produce(units, (units) => {
      units.args = canonicalExpandedUnits;
    }),
    newConverter,
  ];
}

function toBaseUnitsOf(units: AST.Units): [AST.Units, Converter] {
  const [baseUnits, convert] = units.args.reduce(
    ([expandedUnits, convert], maybeBaseUnit) => {
      const knownUnit = getUnitByName(maybeBaseUnit.unit);
      if (knownUnit) {
        const baseUnitName = baseUnitForBaseQuantity(knownUnit.baseQuantity);
        if (knownUnit.name !== baseUnitName) {
          const newUnit = produce(maybeBaseUnit, (unit) => {
            unit.unit = baseUnitName;
          });
          if (knownUnit.doesNotScaleOnConversion) {
            if (maybeBaseUnit.exp !== 1 || maybeBaseUnit.exp !== 1) {
              throw new TypeError(
                `Don't know how to convert to base units of ${stringifyUnitArgs(
                  [maybeBaseUnit]
                )}`
              );
            }
            const nonScalarConvert: Converter = (n) =>
              knownUnit.toBaseQuantity(convert(n));
            return [[...expandedUnits, newUnit], nonScalarConvert];
          }

          const newConvert: Converter = (n) => {
            const multiplyBy = knownUnit
              .toBaseQuantity(new Fraction(1))
              .mul(maybeBaseUnit.multiplier)
              .pow(maybeBaseUnit.exp);
            return convert(n).mul(multiplyBy);
          };
          return [[...expandedUnits, newUnit], newConvert];
        }
      }
      return [[...expandedUnits, maybeBaseUnit], convert];
    },
    [[], identity] as ExpandUnitResult
  );

  return [
    produce(units, (units) => {
      units.args = baseUnits;
    }),
    convert,
  ];
}

export function expandToCanonicalUnits(
  units: AST.Units
): [AST.Units, Converter] {
  const [expandedUnits, convertToNoMultiplierUnits] =
    expandToNoMultiplierUnits(units);
  const [canonicalExpandedUnits, convertToBaseUnits] =
    toBaseUnitsOf(expandedUnits);
  const composedConverter = (n: Fraction): Fraction =>
    convertToBaseUnits(convertToNoMultiplierUnits(n));
  return [canonicalExpandedUnits, composedConverter];
}
