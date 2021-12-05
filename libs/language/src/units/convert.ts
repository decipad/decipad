import Fraction from 'fraction.js';
import produce from 'immer';
import { getUnitByName } from './known-units';
import { Unit, Units } from '../parser/ast-types';
import {
  expandToCanonicalUnits,
  expandFromCanonicalUnits,
  expandUnits,
} from './expand';
import { simplifyUnits, stringifyUnits } from '../type/units';

function areQuantityUnitsCompatible(a: Unit, b: Unit): boolean {
  return a.unit === b.unit && a.exp === b.exp && a.multiplier === b.multiplier;
}

function baseQuantityUnits(units: Units | null): Units | null {
  if (units == null) {
    return units;
  }
  return simplifyUnits(
    produce(units, (units) => {
      units.args = units.args.map((unit) => {
        return produce(unit, (unit) => {
          const knownUnit = getUnitByName(unit.unit);
          return produce(unit, (unit) => {
            unit.unit = knownUnit ? knownUnit.baseQuantity : unit.unit;
          });
        });
      });
    })
  );
}

export function areUnitsConvertible(unitsA: Units, unitsB: Units): boolean {
  const [sourceUnits] = expandUnits(unitsA);
  const [targetUnits] = expandUnits(unitsB);
  const baseQuantitySourceUnits = baseQuantityUnits(sourceUnits);
  const baseQuantityTargetUnits = baseQuantityUnits(targetUnits);

  if (
    (baseQuantitySourceUnits?.args ?? []).length !==
    (baseQuantityTargetUnits?.args ?? []).length
  ) {
    return false;
  }

  const pendingMatchUnits = new Set(baseQuantityTargetUnits?.args);
  for (const baseQuantitySourceUnit of baseQuantitySourceUnits?.args ?? []) {
    for (const pendingMatchUnit of pendingMatchUnits) {
      if (
        areQuantityUnitsCompatible(baseQuantitySourceUnit, pendingMatchUnit)
      ) {
        pendingMatchUnits.delete(pendingMatchUnit);
        break;
      }
    }
  }
  return pendingMatchUnits.size === 0;
}

export function toExpandedBaseQuantity(
  n: Fraction,
  sourceUnits: Units
): [Fraction, Units] {
  const [canonicalTarget, convertToExpandedUnits] =
    expandToCanonicalUnits(sourceUnits);
  return [convertToExpandedUnits(n), canonicalTarget];
}

export function fromExpandedBaseQuantity(
  n: Fraction,
  targetUnits: Units
): [Fraction, Units] {
  const [, convertFromCanonicalUnits] = expandFromCanonicalUnits(targetUnits);
  return [convertFromCanonicalUnits(n), targetUnits];
}

export function convertBetweenUnits(
  n: Fraction,
  from: Units,
  to: Units
): Fraction {
  console.log(
    `convertBetweenUnits: ${n.toString()} from ${stringifyUnits(
      from
    )} to ${stringifyUnits(to)}`
  );
  if (!areUnitsConvertible(from, to)) {
    throw new TypeError(
      `Don't know how to convert between ${stringifyUnits(
        from
      )} and ${stringifyUnits(to)}`
    );
  }
  const [expandedN, expandedUnits] = toExpandedBaseQuantity(n, from);
  console.log(
    `converted to expanded units: ${expandedN.toString()} ${stringifyUnits(
      expandedUnits
    )}`
  );
  const [revertedN, outputUnits] = fromExpandedBaseQuantity(expandedN, to);
  console.log(
    `reverted to: ${revertedN.toString()} ${stringifyUnits(outputUnits)}`
  );
  return revertedN;
}
