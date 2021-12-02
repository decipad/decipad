import Fraction from 'fraction.js';
import produce from 'immer';
import { getDefined } from '@decipad/utils';
import { getUnitByName, toCanonicalUnits } from './known-units';
import { Unit, Units } from '../parser/ast-types';
import { stringifyUnits } from '../type';
import { expandUnits } from './expand';
import { baseUnitForBaseQuantity } from './base-units';
import { simplifyUnits, stringifyUnitArgs } from '../type/units';
import { expandUnitArgs } from '.';

function areSingleUnitsConvertible(a: Unit, b: Unit): boolean {
  if (!a.known && !b.known) {
    return (
      a.multiplier === b.multiplier && a.exp === b.exp && a.unit === b.unit
    );
  }
  const aUnit = getUnitByName(a.unit);
  if (!aUnit) {
    return false;
  }
  const bUnit = getUnitByName(b.unit);
  if (!bUnit) {
    return false;
  }

  return aUnit.baseQuantity === bUnit.baseQuantity && a.exp === b.exp;
}

export function areUnitsConvertible(unitsA: Units, unitsB: Units): boolean {
  const [sourceUnits] = expandUnitArgs(unitsA.args);
  const [pendingMatchUnits] = expandUnitArgs(Array.from(unitsB.args));

  if ((sourceUnits ?? []).length !== (pendingMatchUnits ?? []).length) {
    return false;
  }

  for (const oneSourceUnit of sourceUnits ?? []) {
    let convertibleTo: Unit | undefined;
    for (const oneTargetUnit of pendingMatchUnits ?? []) {
      if (areSingleUnitsConvertible(oneSourceUnit, oneTargetUnit)) {
        convertibleTo = oneTargetUnit;
        break;
      }
    }
    if (convertibleTo) {
      getDefined(pendingMatchUnits).splice(
        getDefined(pendingMatchUnits).indexOf(convertibleTo),
        1
      );
    }
  }

  // are every source unit matched to target unit?
  return (pendingMatchUnits ?? []).length === 0;
}

function convertBetweenSimpleUnits(
  n: Fraction,
  from: Unit,
  to: Unit
): Fraction {
  if (
    from.unit === to.unit &&
    from.multiplier === to.multiplier &&
    from.exp === to.exp
  ) {
    return n;
  }
  if (!areSingleUnitsConvertible(from, to)) {
    throw new TypeError(
      `Don't know how to convert between ${from.unit} and ${to.unit}`
    );
  }

  const fromUnit = getDefined(getUnitByName(from.unit));
  const toUnit = getDefined(getUnitByName(to.unit));

  const { exp } = to; // same as from.exp

  if (fromUnit.doesNotScaleOnConversion || toUnit.doesNotScaleOnConversion) {
    if (from.exp === 1) {
      return toUnit.fromBaseQuantity(fromUnit.toBaseQuantity(n));
    } else {
      throw new TypeError(
        `Don't know how to convert between ${from.unit}^${from.exp} and ${to.unit}^${to.exp}`
      );
    }
  }

  const c1 = fromUnit
    .toBaseQuantity(new Fraction(1).mul(from.multiplier))
    .pow(exp);
  const c2 = toUnit.toBaseQuantity(new Fraction(1).mul(to.multiplier)).pow(exp);

  return n.mul(c1).div(c2);
}

export function convertBetweenUnits(
  n: Fraction,
  from: Units,
  to: Units
): Fraction {
  console.log(
    '(1) converting %s between %s and %s',
    n.toString(),
    stringifyUnits(from),
    stringifyUnits(to)
  );

  const [sourceUnits, convertToExpandedSource] = expandUnitArgs(from.args);
  const [targetUnits, convertToExpandedTarget] = expandUnitArgs(
    Array.from(to.args)
  );

  console.log(
    '(1) converting %s between %s and %s',
    n.toString(),
    stringifyUnitArgs(sourceUnits),
    stringifyUnitArgs(targetUnits)
  );

  const unmatchedUnits = new Set<Unit>(targetUnits ?? []);
  const result = (sourceUnits ?? []).reduce<Fraction>((result, sourceUnit) => {
    let matchedUnit: Unit | undefined;
    for (const targetUnit of unmatchedUnits ?? []) {
      if (areSingleUnitsConvertible(sourceUnit, targetUnit)) {
        matchedUnit = targetUnit;
        break;
      }
    }
    if (matchedUnit) {
      unmatchedUnits.delete(matchedUnit);
      return convertBetweenSimpleUnits(result, sourceUnit, matchedUnit);
    } else {
      throw new TypeError(
        `Don't know how to convert between ${stringifyUnitArgs(
          sourceUnits
        )} and ${stringifyUnitArgs(
          targetUnits
        )}.\nMore specifically, unit ${stringifyUnitArgs([
          sourceUnit,
        ])} has no match to convert to. Candidates were: [${Array.from(
          unmatchedUnits
        )
          .map((u) => stringifyUnitArgs([u]))
          .join(', ')}]`
      );
    }
  }, convertToExpandedSource(n).div(convertToExpandedTarget(new Fraction(1))));

  console.log('result:', result);

  return result;
}

function toBaseUnitsWithNoMultiplier(units: Units): Units {
  return produce(units, (units) => {
    units.args = units.args.map((unit) => {
      return produce(unit, (u) => {
        const knownUnit = getUnitByName(u.unit);
        if (knownUnit) {
          const baseUnit = baseUnitForBaseQuantity(knownUnit.baseQuantity);
          u.unit = baseUnit;
          u.multiplier = 1;
        }
        return u;
      });
    });
  });
}

export function toExpandedBaseQuantity(
  n: Fraction,
  sourceUnits: Units
): [Fraction, Units] {
  const [targetUnits] = expandUnits(toBaseUnitsWithNoMultiplier(sourceUnits));
  console.log(
    'expanded units from %s is %s',
    stringifyUnits(sourceUnits),
    stringifyUnits(targetUnits)
  );
  const canonicalTarget = toCanonicalUnits(targetUnits);
  return [
    convertBetweenUnits(n, simplifyUnits(sourceUnits), canonicalTarget),
    canonicalTarget,
  ];
}

export function fromExpandedBaseQuantity(
  n: Fraction,
  targetUnits: Units
): [Fraction, Units] {
  const [sourceUnits] = expandUnits(toBaseUnitsWithNoMultiplier(targetUnits));
  console.log(
    'expanded units from %s is %s',
    stringifyUnits(sourceUnits),
    stringifyUnits(targetUnits)
  );
  return [
    convertBetweenUnits(
      n,
      sourceUnits,
      simplifyUnits(toCanonicalUnits(targetUnits))
    ),
    targetUnits,
  ];
}
