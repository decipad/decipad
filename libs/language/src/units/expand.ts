import Fraction from 'fraction.js';
import { getDefined } from '@decipad/utils';
import { produce } from 'immer';
import { getUnitByName } from './known-units';
import { AST } from '../parser';
import { normalizeUnits } from '../type';
import { expansions } from './expansions';
import { baseUnitForBaseQuantity } from './base-units';
import { identity } from '../utils';
import { stringifyUnitArgs } from '../type/units';

type Converter = (n: Fraction) => Fraction;
type ExpandUnitResult = [AST.Unit[], Converter];

/* expandUnits */

function expandUnit(unit: AST.Unit): ExpandUnitResult {
  if (unit.unit) {
    const knownUnit = getUnitByName(unit.unit);
    if (knownUnit) {
      const expandTo = expansions[knownUnit.baseQuantity];
      if (expandTo) {
        const unitConverter = getDefined(
          getUnitByName(unit.unit),
          `panic: could not find unit with name ${unit.unit}`
        );
        const newUnits = expandTo.expandedUnits.map((expandedUnit) => {
          const targetUnitName = baseUnitForBaseQuantity(
            expandedUnit.baseQuantity
          );
          return {
            unit: targetUnitName,
            exp: expandedUnit.exp * unit.exp,
            multiplier: 1,
            known: true,
          };
        });

        const converter: Converter = (n) =>
          expandTo.convertToExpanded(
            unitConverter.toBaseQuantity(n.mul(unit.multiplier ** unit.exp))
          );
        return [newUnits, converter];
      }
    }
  }
  return [[unit], identity];
}

export function expandUnitArgs(
  _units: AST.Unit[]
): [AST.Unit[] | null, Converter] {
  let units = _units;
  let converter: Converter = identity;
  let beforeCount = units.length;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [expandedUnits, newConverter] = units
      .map(expandUnit)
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

export function expandUnits(units: AST.Units): [AST.Units, Converter] {
  const [unitArgs, converter] = expandUnitArgs(units.args);
  return [
    produce(units, (u) => {
      u.args = unitArgs ?? [];
    }),
    converter,
  ];
}

/* expandToCanonicalUnits */

function expandToNoMultiplierUnits(units: AST.Units): [AST.Units, Converter] {
  const [expandedUnits, converter] = expandUnits(units);
  const [canonicalExpandedUnits, newConverter] = expandedUnits.args.reduce(
    ([expandedUnits, convert], maybeCanonicalUnit) => {
      if (maybeCanonicalUnit.multiplier !== 1 || maybeCanonicalUnit.exp !== 1) {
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
          const newConvert: Converter = (n) =>
            convert(n).mul(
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

/* expandFromCanonicalUnits */

function expandFromUnit(unit: AST.Unit): ExpandUnitResult {
  if (unit.unit) {
    const knownUnit = getUnitByName(unit.unit);
    if (knownUnit) {
      const expandTo = expansions[knownUnit.baseQuantity];
      if (expandTo) {
        const unitConverter = getDefined(
          getUnitByName(unit.unit),
          `panic: could not find unit with name ${unit.unit}`
        );
        const newUnits = expandTo.expandedUnits.map((expandedUnit) => {
          const targetUnitName = baseUnitForBaseQuantity(
            expandedUnit.baseQuantity
          );
          return {
            unit: targetUnitName,
            exp: expandedUnit.exp * unit.exp,
            multiplier: 1,
            known: true,
          };
        });

        const converter: Converter = (n) =>
          expandTo.convertToExpanded(
            unitConverter.fromBaseQuantity(n.mul(unit.multiplier ** unit.exp))
          );
        return [newUnits, converter];
      }
    }
  }
  return [[unit], identity];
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
      if (maybeCanonicalUnit.multiplier !== 1 || maybeCanonicalUnit.exp !== 1) {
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
            if (maybeBaseUnit.exp !== 1 || maybeBaseUnit.exp !== 1) {
              throw new TypeError(
                `Don't know how to convert to base units of ${stringifyUnitArgs(
                  [maybeBaseUnit]
                )}`
              );
            }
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
  const [, convertToBaseUnits] = fromBaseUnitsOf(expandedUnits);
  const composedConverter = (n: Fraction): Fraction =>
    convertToBaseUnits(convertToNoMultiplierUnits(n));
  return [units, composedConverter];
}
