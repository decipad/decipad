import Fraction from 'fraction.js';
import { produce } from 'immer';
import { AST } from '../../parser';
import { getUnitByName } from '../known-units';
import { normalizeUnits } from '../../type';
import { baseUnitForBaseQuantity } from '../base-units';
import { identity } from '../../utils';
import { stringifyUnits, stringifyUnitArgs } from '../../type/units';
import { Converter, ExpandUnitResult } from '.';
import { expandUnit } from './expand-units';

/* expandFromCanonicalUnits */

function expandFromUnit(unit: AST.Unit): ExpandUnitResult {
  const [expandedUnits, convert] = expandUnit(unit);
  const invertedConvert: Converter = (n) => n.div(convert(new Fraction(1)));
  return [expandedUnits, invertedConvert];
}

export function expandFromUnitArgs(
  _units: AST.Unit[]
): [AST.Unit[] | null, Converter] {
  let units = _units;
  let converter: Converter = identity;
  let beforeCount = units.length;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [expandedUnits, newConverter] = units
      .map(expandFromUnit)
      .reduce(
        ([allExpandedUnits, allConverters], [expandedUnits, converter]) => [
          [...(allExpandedUnits ?? []), ...expandedUnits],
          (n) => allConverters(converter(n)),
        ],
        [[], converter]
      );
    units = normalizeUnits(expandedUnits) ?? [];
    converter = newConverter;
    if (units.length === beforeCount) {
      break;
    }
    beforeCount = units.length;
  }
  return [units, converter];
}

function expandFromUnits(units: AST.Units): [AST.Units, Converter] {
  const [unitArgs, converter] = expandFromUnitArgs(units.args);
  return [
    produce(units, (u) => {
      u.args = unitArgs ?? [];
    }),
    converter,
  ];
}

function expandFromNoMultiplierUnits(units: AST.Units): [AST.Units, Converter] {
  const [expandedUnits, converter] = expandFromUnits(units);
  const [canonicalExpandedUnits, newConverter] = expandedUnits.args.reduce(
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
        console.log(
          `expandFromNoMultiplierUnits: converting to ${stringifyUnitArgs([
            maybeCanonicalUnit,
          ])} dividing by ${
            maybeCanonicalUnit.multiplier ** maybeCanonicalUnit.exp
          }`
        );
        const newConverter = (n: Fraction): Fraction =>
          convert(n).div(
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

function fromBaseUnitsOf(units: AST.Units): [AST.Units, Converter] {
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
            if (maybeBaseUnit.multiplier ** maybeBaseUnit.exp !== 1) {
              throw new TypeError(
                `Don't know how to convert to base units of ${stringifyUnitArgs(
                  [maybeBaseUnit]
                )}`
              );
            }
            console.log(
              `fromBaseUnitsOf: converting ${stringifyUnitArgs([
                maybeBaseUnit,
              ])} using converter ${knownUnit.fromBaseQuantity.toString()}`
            );
            const nonScalarConvert: Converter = (n) =>
              knownUnit.fromBaseQuantity(convert(n));
            return [[...expandedUnits, newUnit], nonScalarConvert];
          }

          const newConvert: Converter = (n) =>
            convert(n).div(
              knownUnit
                .toBaseQuantity(new Fraction(1))
                .mul(maybeBaseUnit.multiplier)
                .pow(maybeBaseUnit.exp)
            );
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

export function expandFromCanonicalUnits(
  units: AST.Units
): [AST.Units, Converter] {
  const [expandedUnits, convertToNoMultiplierUnits] =
    expandFromNoMultiplierUnits(units);
  console.log(
    `I guess that canonical units were ${stringifyUnits(expandedUnits)}`
  );

  const [baseUnits, convertToBaseUnits] = fromBaseUnitsOf(expandedUnits);
  console.log(
    `fromBaseUnitsOf ${stringifyUnits(expandedUnits)} is ${stringifyUnits(
      baseUnits
    )} and converter is ${convertToBaseUnits.toString()}`
  );
  const composedConverter = (n: Fraction): Fraction =>
    convertToBaseUnits(convertToNoMultiplierUnits(n));
  return [units, composedConverter];
}
