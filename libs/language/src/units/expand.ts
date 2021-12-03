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
    console.log('expandUnit', unit);
    const knownUnit = getUnitByName(unit.unit);
    if (knownUnit) {
      const expandTo = expansions[knownUnit.baseQuantity];
      if (expandTo) {
        const unitConverter = getDefined(getUnitByName(unit.unit));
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

        console.log('new units', newUnits);

        const converter: Converter = (n) =>
          expandTo.convertToExpanded(
            unitConverter.toBaseQuantity(n.mul(unit.multiplier ** unit.exp))
          );
        return [newUnits, converter];
      }
    }
  }
  console.log('new units:', unit);
  return [[unit], identity];
}

export function expandUnitArgs(
  _units: AST.Unit[]
): [AST.Unit[] | null, Converter] {
  let units = _units;
  let converter: Converter = identity;
  let beforeCount = units.length;
  console.log('expandUnitArgs', stringifyUnitArgs(units));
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
  console.log('expandUnits: expanded to', unitArgs);
  return [
    produce(units, (u) => {
      u.args = unitArgs ?? [];
    }),
    converter,
  ];
}

/* expandToCanonicalUnits */

function expandToNoMultiplierUnits(units: AST.Units): [AST.Units, Converter] {
  console.log('expandToNoMultiplierUnits', units);
  const [expandedUnits, converter] = expandUnits(units);
  console.log('expandToNoMultiplierUnits', expandedUnits);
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
        console.log('new converter for', maybeCanonicalUnit);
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
  console.log('expandToNoMultiplierUnits (2)', canonicalExpandedUnits);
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
          console.log(
            'going to convert using',
            knownUnit.toBaseQuantity.toString()
          );
          const newConvert = (n: Fraction): Fraction =>
            convert(n).mul(
              knownUnit
                .toBaseQuantity(new Fraction(1))
                .mul(maybeBaseUnit.multiplier)
                .pow(maybeBaseUnit.exp)
            );
          const newUnit = produce(maybeBaseUnit, (unit) => {
            unit.unit = baseUnitName;
          });
          console.log('toBaseUnitsOf: new unit is', newUnit);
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
  const [expandedUnits, convert] = expandToNoMultiplierUnits(units);
  const [canonicalExpandedUnits, newConvert] = toBaseUnitsOf(expandedUnits);
  const composedConverter = (n: Fraction): Fraction => newConvert(convert(n));
  return [canonicalExpandedUnits, composedConverter];
}

/* expandFromCanonicalUnits */

function fromExpandedUnitOf(unit: AST.Unit): ExpandUnitResult {
  if (unit.unit) {
    console.log('fromExpandedUnitOf', unit);
    const knownUnit = getUnitByName(unit.unit);
    if (knownUnit) {
      const expandTo = expansions[knownUnit.baseQuantity];
      if (expandTo) {
        const unitConverter = getDefined(getUnitByName(unit.unit));
        const newUnits = expandTo.expandedUnits.map((expandedUnit) => {
          const targetUnitName = baseUnitForBaseQuantity(
            expandedUnit.baseQuantity
          );
          return {
            unit: targetUnitName,
            exp: expandedUnit.exp * unit.exp,
            multiplier: unit.multiplier,
            known: true,
          };
        });

        console.log('new units', newUnits);

        const converter: Converter = (n) =>
          expandTo.convertToExpanded(unitConverter.fromBaseQuantity(n));
        return [newUnits, converter];
      }
    }
  }
  console.log('new units:', unit);
  return [[unit], identity];
}

function fromExpandedUnitsOfArgs(_units: AST.Unit[]): ExpandUnitResult {
  let units = _units;
  let converter: Converter = identity;
  let beforeCount = units.length;
  console.log('fromExpandedUnitsOfArgs', stringifyUnitArgs(units));
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [expandedUnits, newConverter] = units
      .map(fromExpandedUnitOf)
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

function fromExpandedUnitsOf(units: AST.Units): [AST.Units, Converter] {
  const [expandedUnits, convert] = fromExpandedUnitsOfArgs(units.args);
  return [
    produce(units, (units) => {
      units.args = expandedUnits;
    }),
    convert,
  ];
}

function expandFromNoMultiplierUnitsOf(
  units: AST.Units
): [AST.Units, Converter] {
  const [noMultiplierUnits, convert] = units.args.reduce(
    ([units, convert], unit) => {
      const newConvert: Converter = (n) =>
        convert(n).div(unit.multiplier ** unit.exp);
      return [[...units, unit], newConvert];
    },
    [[], identity] as ExpandUnitResult
  );
  return [
    produce(units, (units) => {
      units.args = noMultiplierUnits;
    }),
    convert,
  ];
}

function fromBaseUnitsOf(units: AST.Units): [AST.Units, Converter] {
  return expandFromNoMultiplierUnitsOf(units);
}

export function expandFromCanonicalUnits(
  targetUnits: AST.Units
): [AST.Units, Converter] {
  const [targetExpandedUnits, convertFromExpandedUnits] =
    fromExpandedUnitsOf(targetUnits);
  const [canonicalExpandedUnits, convertFromBaseUnits] =
    fromBaseUnitsOf(targetExpandedUnits);

  const newConvert: Converter = (n) =>
    convertFromBaseUnits(convertFromExpandedUnits(n));
  return [canonicalExpandedUnits, newConvert];
}
