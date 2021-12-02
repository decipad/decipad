import Fraction from 'fraction.js';
import { getDefined } from '@decipad/utils';
import { getUnitByName, toCanonicalUnits } from './known-units';
import { Unit, Units } from '../parser/ast-types';
import { stringifyUnits } from '../type';
import { expandUnits } from './expand';
import { simplifyUnits, stringifyUnitArgs } from '../type/units';
import { expandUnitArgs } from '.';
import { canonicalUnitAndValueConversion } from './canonize';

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

function convertBetweenCanonicalUnits(
  n: Fraction,
  from: Unit[],
  to: Unit[]
): Fraction {
  console.log(
    '(1) converting %s between %s and %s',
    n.toString(),
    stringifyUnitArgs(from),
    stringifyUnitArgs(to)
  );

  const unmatchedUnits = new Set<Unit>(to);
  const result = from.reduce<Fraction>((result, sourceUnit) => {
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
          from
        )} and ${stringifyUnitArgs(
          to
        )}.\nMore specifically, unit ${stringifyUnitArgs([
          sourceUnit,
        ])} has no match to convert to. Candidates were: [${Array.from(
          unmatchedUnits
        )
          .map((u) => stringifyUnitArgs([u]))
          .join(', ')}]`
      );
    }
  }, n);

  console.log('result:', result);

  return result;
}

export function convertBetweenUnits(
  _n: Fraction,
  from: Units,
  to: Units
): Fraction {
  const [sourceUnits, convertToExpandedSource] = expandUnitArgs(from.args);
  const [targetUnits, convertToExpandedTarget] = expandUnitArgs(to.args);

  const [canonicalSourceUnits, convertToCanonicalSource] =
    canonicalUnitAndValueConversion(sourceUnits);
  const [canonicalTargetUnits, convertToCanonicalTarget] =
    canonicalUnitAndValueConversion(targetUnits);

  let n = _n;
  n = convertBetweenCanonicalUnits(
    convertToCanonicalSource(convertToExpandedSource(n)),
    canonicalSourceUnits ?? [],
    canonicalTargetUnits ?? []
  );

  return n.div(
    convertToCanonicalTarget(convertToExpandedTarget(new Fraction(1)))
  );
}

export function toExpandedBaseQuantity(
  n: Fraction,
  sourceUnits: Units
): [Fraction, Units] {
  const [targetUnits] = expandUnits(sourceUnits);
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
  const [sourceUnits] = expandUnits(targetUnits);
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
